from rest_framework import serializers, generics, status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from django.urls import path
from django.db import transaction
from .models import Order, OrderItem
from accounts.models import Address
from carts.models import Cart


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'product_name', 'quantity', 'unit_price', 'total_price']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    shipping_address_detail = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'status', 'shipping_address', 'shipping_address_detail',
            'subtotal', 'shipping_cost', 'discount_amount', 'total_amount',
            'notes', 'tracking_number', 'estimated_delivery', 'items', 'created_at', 'updated_at'
        ]

    def get_shipping_address_detail(self, obj):
        if obj.shipping_address:
            return {
                'full_name': obj.shipping_address.full_name,
                'phone': obj.shipping_address.phone,
                'address': f"{obj.shipping_address.address_line1}, {obj.shipping_address.city}, {obj.shipping_address.state} - {obj.shipping_address.postal_code}",
                'country': obj.shipping_address.country,
            }
        return None


class CreateOrderSerializer(serializers.Serializer):
    address_id = serializers.IntegerField()
    notes = serializers.CharField(required=False, allow_blank=True)


class OrderListView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Order.objects.all().prefetch_related('items')
        elif user.role == 'seller':
            return Order.objects.filter(items__seller=user).distinct().prefetch_related('items')
        return Order.objects.filter(user=user).prefetch_related('items')


class OrderDetailView(generics.RetrieveAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role in ['admin', 'seller']:
            return Order.objects.all()
        return Order.objects.filter(user=user)


class CreateOrderView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        serializer = CreateOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            address = Address.objects.get(id=serializer.validated_data['address_id'], user=request.user)
            cart = Cart.objects.get(user=request.user)
            if not cart.items.exists():
                return Response({'error': 'Cart is empty'}, status=status.HTTP_400_BAD_REQUEST)

            subtotal = cart.subtotal
            shipping_cost = 0 if subtotal >= 500 else 49
            total = subtotal + shipping_cost

            order = Order.objects.create(
                user=request.user,
                shipping_address=address,
                subtotal=subtotal,
                shipping_cost=shipping_cost,
                total_amount=total,
                notes=serializer.validated_data.get('notes', '')
            )

            for item in cart.items.select_related('product'):
                OrderItem.objects.create(
                    order=order,
                    product=item.product,
                    product_name=item.product.name,
                    seller=item.product.seller,
                    quantity=item.quantity,
                    unit_price=item.unit_price,
                )
                # Reduce stock
                item.product.stock -= item.quantity
                item.product.save()

            cart.items.all().delete()
            return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)
        except Address.DoesNotExist:
            return Response({'error': 'Address not found'}, status=status.HTTP_404_NOT_FOUND)
        except Cart.DoesNotExist:
            return Response({'error': 'Cart not found'}, status=status.HTTP_404_NOT_FOUND)


class CancelOrderView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        try:
            order = Order.objects.get(id=pk, user=request.user)
            if order.status not in ['pending', 'confirmed']:
                return Response({'error': 'Order cannot be cancelled at this stage'}, status=status.HTTP_400_BAD_REQUEST)
            order.status = 'cancelled'
            order.save()
            # Restore stock
            for item in order.items.select_related('product'):
                if item.product:
                    item.product.stock += item.quantity
                    item.product.save()
            return Response({'message': 'Order cancelled', 'order': OrderSerializer(order).data})
        except Order.DoesNotExist:
            return Response({'error': 'Order not found'}, status=status.HTTP_404_NOT_FOUND)


class UpdateOrderStatusView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        try:
            if request.user.role == 'seller':
                order = Order.objects.filter(items__seller=request.user).distinct().get(id=pk)
            elif request.user.role == 'admin':
                order = Order.objects.get(id=pk)
            else:
                return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
            new_status = request.data.get('status')
            tracking = request.data.get('tracking_number', '')
            if new_status not in dict(Order.STATUS_CHOICES):
                return Response({'error': 'Invalid status'}, status=status.HTTP_400_BAD_REQUEST)
            order.status = new_status
            if tracking:
                order.tracking_number = tracking
            order.save()
            return Response(OrderSerializer(order).data)
        except Order.DoesNotExist:
            return Response({'error': 'Order not found'}, status=status.HTTP_404_NOT_FOUND)


urlpatterns = [
    path('orders/', OrderListView.as_view(), name='order-list'),
    path('orders/<int:pk>/', OrderDetailView.as_view(), name='order-detail'),
    path('orders/create/', CreateOrderView.as_view(), name='order-create'),
    path('orders/<int:pk>/cancel/', CancelOrderView.as_view(), name='order-cancel'),
    path('orders/<int:pk>/status/', UpdateOrderStatusView.as_view(), name='order-status'),
]
