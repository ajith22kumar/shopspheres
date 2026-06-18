from rest_framework import viewsets, generics, status, permissions, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from django_filters import rest_framework as django_filters
from django.utils.text import slugify
from django.db.models import Q
from .models import Category, Brand, Product, ProductImage, Wishlist
from .serializers import (
    CategorySerializer, BrandSerializer, ProductListSerializer,
    ProductDetailSerializer, ProductCreateUpdateSerializer,
    ProductImageSerializer, WishlistSerializer
)


class ProductFilter(django_filters.FilterSet):
    min_price = django_filters.NumberFilter(field_name='price', lookup_expr='gte')
    max_price = django_filters.NumberFilter(field_name='price', lookup_expr='lte')
    min_rating = django_filters.NumberFilter(field_name='average_rating', lookup_expr='gte')
    category = django_filters.CharFilter(method='filter_category')
    brand = django_filters.CharFilter(field_name='brand__slug')
    in_stock = django_filters.BooleanFilter(field_name='stock', method='filter_in_stock')
    featured = django_filters.BooleanFilter(field_name='is_featured')

    def filter_category(self, queryset, name, value):
        from products.models import Category
        # Try to find category by slug
        try:
            cat = Category.objects.get(slug=value)
            # Include products from this category AND all its children
            child_ids = list(cat.children.values_list('id', flat=True))
            all_cat_ids = [cat.id] + child_ids
            return queryset.filter(category_id__in=all_cat_ids)
        except Category.DoesNotExist:
            return queryset.none()

    def filter_in_stock(self, queryset, name, value):
        if value:
            return queryset.filter(stock__gt=0)
        return queryset

    class Meta:
        model = Product
        fields = ['category', 'brand', 'min_price', 'max_price', 'min_rating', 'in_stock', 'featured']
    in_stock = django_filters.BooleanFilter(field_name='stock', method='filter_in_stock')
    featured = django_filters.BooleanFilter(field_name='is_featured')

    def filter_in_stock(self, queryset, name, value):
        if value:
            return queryset.filter(stock__gt=0)
        return queryset

    class Meta:
        model = Product
        fields = ['category', 'brand', 'min_price', 'max_price', 'min_rating', 'in_stock', 'featured']


class IsSellerOrAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.is_authenticated and request.user.role in ['seller', 'admin']

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.seller == request.user or request.user.role == 'admin'


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.filter(is_active=True, parent=None)
    serializer_class = CategorySerializer
    lookup_field = 'slug'
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name']

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [permissions.IsAdminUser()]
        return [permissions.AllowAny()]


class BrandViewSet(viewsets.ModelViewSet):
    queryset = Brand.objects.filter(is_active=True)
    serializer_class = BrandSerializer
    lookup_field = 'slug'

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [permissions.IsAdminUser()]
        return [permissions.AllowAny()]


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.filter(is_active=True).select_related('category', 'brand', 'seller').prefetch_related('images')
    permission_classes = [IsSellerOrAdmin]
    filter_backends = [django_filters.DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = ProductFilter
    search_fields = ['name', 'description', 'brand__name', 'category__name']
    ordering_fields = ['price', 'average_rating', 'created_at', 'review_count']
    ordering = ['-created_at']
    lookup_field = 'slug'

    def get_serializer_class(self):
        if self.action == 'list':
            return ProductListSerializer
        if self.action in ['create', 'update', 'partial_update']:
            return ProductCreateUpdateSerializer
        return ProductDetailSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        return [IsSellerOrAdmin()]

    def perform_create(self, serializer):
        name = serializer.validated_data.get('name', '')
        slug = slugify(name)
        counter = 1
        while Product.objects.filter(slug=slug).exists():
            slug = f"{slugify(name)}-{counter}"
            counter += 1
        serializer.save(seller=self.request.user, slug=slug)

    @action(detail=False, methods=['get'])
    def featured(self, request):
        products = self.get_queryset().filter(is_featured=True)[:8]
        serializer = ProductListSerializer(products, many=True, context={'request': request})
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def seller_products(self, request):
        if not request.user.is_authenticated or request.user.role not in ['seller', 'admin']:
            return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
        products = Product.objects.filter(seller=request.user)
        serializer = ProductListSerializer(products, many=True, context={'request': request})
        return Response(serializer.data)

    @action(detail=True, methods=['post'], parser_classes=[MultiPartParser, FormParser])
    def upload_image(self, request, slug=None):
        product = self.get_object()
        images = request.FILES.getlist('images')
        is_primary = request.data.get('is_primary', False)
        created = []
        for i, img in enumerate(images):
            pi = ProductImage.objects.create(
                product=product,
                image=img,
                is_primary=(is_primary and i == 0),
                order=product.images.count() + i
            )
            created.append(ProductImageSerializer(pi).data)
        return Response(created, status=status.HTTP_201_CREATED)


class WishlistView(generics.RetrieveAPIView):
    serializer_class = WishlistSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        wishlist, _ = Wishlist.objects.get_or_create(user=self.request.user)
        return wishlist


class WishlistToggleView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        product_id = request.data.get('product_id')
        try:
            product = Product.objects.get(id=product_id, is_active=True)
            wishlist, _ = Wishlist.objects.get_or_create(user=request.user)
            if product in wishlist.products.all():
                wishlist.products.remove(product)
                return Response({'message': 'Removed from wishlist', 'added': False})
            else:
                wishlist.products.add(product)
                return Response({'message': 'Added to wishlist', 'added': True})
        except Product.DoesNotExist:
            return Response({'error': 'Product not found'}, status=status.HTTP_404_NOT_FOUND)
