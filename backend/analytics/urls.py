from django.urls import path
from .views import AdminDashboardView, SellerDashboardView

urlpatterns = [
    path('analytics/admin/', AdminDashboardView.as_view(), name='admin-analytics'),
    path('analytics/seller/', SellerDashboardView.as_view(), name='seller-analytics'),
]
