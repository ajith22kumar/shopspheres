from rest_framework import serializers, generics, status, permissions
from rest_framework.response import Response
from django.urls import path
from .models import Review
from accounts.serializers import UserSerializer


class ReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()
    user_avatar = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = [
            'id', 'user', 'user_name', 'user_avatar', 'product',
            'rating', 'title', 'body', 'is_verified_purchase',
            'helpful_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['user', 'is_verified_purchase', 'helpful_count']

    def get_user_name(self, obj):
        return obj.user.get_full_name()

    def get_user_avatar(self, obj):
        if obj.user.profile_picture:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.user.profile_picture.url)
        return None


class ReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = ReviewSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        product_id = self.kwargs.get('product_id')
        return Review.objects.filter(
            product_id=product_id,
            is_approved=True
        ).select_related('user').order_by('-created_at')

    def perform_create(self, serializer):
        from products.models import Product
        product_id = self.kwargs.get('product_id')

        try:
            product = Product.objects.get(id=product_id, is_active=True)
        except Product.DoesNotExist:
            raise serializers.ValidationError({'product': 'Product not found'})

        # Check if user already reviewed this product
        if Review.objects.filter(
            user=self.request.user,
            product=product
        ).exists():
            raise serializers.ValidationError(
                {'detail': 'You have already reviewed this product'}
            )

        # Check verified purchase
        verified = False
        try:
            from orders.models import OrderItem
            verified = OrderItem.objects.filter(
                order__user=self.request.user,
                product=product,
                order__status='delivered'
            ).exists()
        except Exception:
            verified = False

        serializer.save(
            user=self.request.user,
            product=product,
            is_verified_purchase=verified
        )


class ReviewDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role == 'admin':
            return Review.objects.all()
        return Review.objects.filter(user=self.request.user)

    def perform_destroy(self, instance):
        instance.delete()