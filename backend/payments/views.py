import razorpay
import hmac
import hashlib
from rest_framework import status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import serializers
from django.conf import settings
from django.urls import path
from .models import Payment
from orders.models import Order


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = '__all__'


class CreatePaymentView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        order_id = request.data.get('order_id')
        method = request.data.get('method', 'razorpay')
        try:
            order = Order.objects.get(id=order_id, user=request.user)

            if method == 'cod':
                payment = Payment.objects.create(
                    order=order, user=request.user,
                    method='cod', status='pending', amount=order.total_amount
                )
                order.status = 'confirmed'
                order.save()
                return Response({'message': 'COD order confirmed', 'payment': PaymentSerializer(payment).data})

            # Razorpay
            client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))
            rz_order = client.order.create({
                'amount': int(order.total_amount * 100),  # paise
                'currency': 'INR',
                'receipt': order.order_number,
                'payment_capture': 1
            })
            payment = Payment.objects.create(
                order=order, user=request.user,
                method='razorpay', status='pending',
                amount=order.total_amount,
                razorpay_order_id=rz_order['id']
            )
            return Response({
                'razorpay_order_id': rz_order['id'],
                'razorpay_key_id': settings.RAZORPAY_KEY_ID,
                'amount': int(order.total_amount * 100),
                'currency': 'INR',
                'order_number': order.order_number,
            })
        except Order.DoesNotExist:
            return Response({'error': 'Order not found'}, status=status.HTTP_404_NOT_FOUND)


class VerifyPaymentView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        rzp_order_id = request.data.get('razorpay_order_id')
        rzp_payment_id = request.data.get('razorpay_payment_id')
        rzp_signature = request.data.get('razorpay_signature')

        try:
            payment = Payment.objects.get(razorpay_order_id=rzp_order_id)
            # Verify signature
            key_secret = settings.RAZORPAY_KEY_SECRET
            msg = f"{rzp_order_id}|{rzp_payment_id}"
            generated_sig = hmac.new(
                key_secret.encode(), msg.encode(), hashlib.sha256
            ).hexdigest()

            if generated_sig == rzp_signature:
                payment.razorpay_payment_id = rzp_payment_id
                payment.razorpay_signature = rzp_signature
                payment.status = 'completed'
                payment.save()
                payment.order.status = 'confirmed'
                payment.order.save()
                return Response({'message': 'Payment verified successfully', 'payment': PaymentSerializer(payment).data})
            else:
                payment.status = 'failed'
                payment.save()
                return Response({'error': 'Invalid signature'}, status=status.HTTP_400_BAD_REQUEST)
        except Payment.DoesNotExist:
            return Response({'error': 'Payment not found'}, status=status.HTTP_404_NOT_FOUND)


urlpatterns = [
    path('payments/create/', CreatePaymentView.as_view(), name='payment-create'),
    path('payments/verify/', VerifyPaymentView.as_view(), name='payment-verify'),
]
