from rest_framework import serializers
from .models import Category, Brand, Product, ProductImage, Wishlist


class CategorySerializer(serializers.ModelSerializer):
    children = serializers.SerializerMethodField()
    product_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description', 'image', 'parent', 'children', 'product_count', 'is_active']

    def get_children(self, obj):
        if obj.children.exists():
            return CategorySerializer(obj.children.filter(is_active=True), many=True).data
        return []

    def get_product_count(self, obj):
        return obj.products.filter(is_active=True).count()


class BrandSerializer(serializers.ModelSerializer):
    product_count = serializers.SerializerMethodField()

    class Meta:
        model = Brand
        fields = ['id', 'name', 'slug', 'description', 'logo', 'website', 'product_count', 'is_active']

    def get_product_count(self, obj):
        return obj.products.filter(is_active=True).count()


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ['id', 'image', 'alt_text', 'is_primary', 'order']


class ProductListSerializer(serializers.ModelSerializer):
    primary_image = serializers.SerializerMethodField()
    category_name = serializers.SerializerMethodField()
    brand_name = serializers.SerializerMethodField()
    discount_percentage = serializers.ReadOnlyField()
    effective_price = serializers.ReadOnlyField()
    seller_name = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'short_description', 'price', 'discount_price',
            'effective_price', 'discount_percentage', 'stock', 'average_rating',
            'review_count', 'primary_image', 'category_name', 'brand_name',
            'seller_name', 'is_featured', 'created_at'
        ]

    def get_primary_image(self, obj):
     img = obj.images.filter(is_primary=True).first() or obj.images.first()
     if img:
        img_str = str(img.image)
        if img_str.startswith('http'):
            return img_str
        try:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(img.image.url)
        except Exception:
            return img_str
     return None

    def get_category_name(self, obj):
        return obj.category.name if obj.category else None

    def get_brand_name(self, obj):
        return obj.brand.name if obj.brand else None

    def get_seller_name(self, obj):
        return obj.seller.get_full_name()


class ProductDetailSerializer(ProductListSerializer):
    images = ProductImageSerializer(many=True, read_only=True)

    class Meta(ProductListSerializer.Meta):
        fields = ProductListSerializer.Meta.fields + [
            'description', 'sku', 'weight', 'images', 'updated_at'
        ]


class ProductCreateUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = [
            'name', 'slug', 'category', 'brand', 'description', 'short_description',
            'price', 'discount_price', 'stock', 'sku', 'weight', 'is_active', 'is_featured'
        ]

    def validate_discount_price(self, value):
        if value and 'price' in self.initial_data:
            try:
                price = float(self.initial_data['price'])
                if float(value) >= price:
                    raise serializers.ValidationError('Discount price must be less than original price')
            except (ValueError, TypeError):
                pass
        return value


class WishlistSerializer(serializers.ModelSerializer):
    products = ProductListSerializer(many=True, read_only=True)
    product_count = serializers.SerializerMethodField()

    class Meta:
        model = Wishlist
        fields = ['id', 'products', 'product_count', 'updated_at']

    def get_product_count(self, obj):
        return obj.products.count()
