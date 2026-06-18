from django.contrib import admin
from .models import Category, Brand, Product, ProductImage, Wishlist

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["name","category","brand","price","discount_price","stock","is_active","is_featured","average_rating"]
    list_filter = ["is_active","is_featured","category","brand"]
    search_fields = ["name","sku"]
    prepopulated_fields = {"slug": ("name",)}
    list_editable = ["is_active","is_featured","stock"]

admin.site.register(Category)
admin.site.register(Brand)
admin.site.register(ProductImage)
admin.site.register(Wishlist)
