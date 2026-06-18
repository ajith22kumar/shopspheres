from django.urls import path
from .views import NotificationListView, MarkReadView

urlpatterns = [
    path('notifications/', NotificationListView.as_view(), name='notifications'),
    path('notifications/mark-read/', MarkReadView.as_view(), name='mark-read'),
]
