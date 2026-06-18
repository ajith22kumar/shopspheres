from rest_framework import permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from django.urls import path
from django.db.models import Sum, Count, Avg
from django.db.models.functions import TruncMonth, TruncDay
from django.utils import timezone
from datetime import timedelta
from orders.models import Order, OrderItem
from accounts.models import User
from products.models import Product
from payments.models import Payment


class AdminDashboardView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        now = timezone.now()
        month_start = now.replace(day=1, hour=0, minute=0, second=0)
        total_revenue = Payment.objects.filter(status='completed').aggregate(total=Sum('amount'))['total'] or 0
        monthly_revenue = Payment.objects.filter(status='completed', created_at__gte=month_start).aggregate(total=Sum('amount'))['total'] or 0
        data = {
            'total_users': User.objects.filter(role='customer').count(),
            'total_sellers': User.objects.filter(role='seller').count(),
            'total_products': Product.objects.filter(is_active=True).count(),
            'total_orders': Order.objects.count(),
            'total_revenue': float(total_revenue),
            'monthly_revenue': float(monthly_revenue),
            'pending_orders': Order.objects.filter(status='pending').count(),
            'new_users_this_month': User.objects.filter(date_joined__gte=month_start).count(),
        }
        # Monthly sales chart (last 6 months)
        sales_data = (
            Payment.objects.filter(status='completed')
            .annotate(month=TruncMonth('created_at'))
            .values('month')
            .annotate(total=Sum('amount'), count=Count('id'))
            .order_by('-month')[:6]
        )
        data['monthly_sales'] = [
            {'month': s['month'].strftime('%b %Y'), 'total': float(s['total']), 'count': s['count']}
            for s in sales_data
        ]
        return Response(data)


class SellerDashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if request.user.role not in ['seller', 'admin']:
            from rest_framework import status
            return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
        seller = request.user
        products = Product.objects.filter(seller=seller)
        seller_orders = OrderItem.objects.filter(seller=seller)
        total_revenue = seller_orders.aggregate(total=Sum('total_price'))['total'] or 0
        data = {
            'total_products': products.count(),
            'active_products': products.filter(is_active=True).count(),
            'total_orders': seller_orders.values('order').distinct().count(),
            'total_revenue': float(total_revenue),
            'low_stock': list(products.filter(stock__lte=5).values('id', 'name', 'stock')),
            'recent_orders': list(
                seller_orders.values('order__order_number', 'order__status', 'order__created_at')
                .order_by('-order__created_at')[:5]
            ),
        }
        return Response(data)


urlpatterns = [
    path('analytics/admin/', AdminDashboardView.as_view(), name='admin-analytics'),
    path('analytics/seller/', SellerDashboardView.as_view(), name='seller-analytics'),
]
