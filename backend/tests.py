"""
ShopSphere Test Suite
Run: pytest  or  python manage.py test
"""
from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from decimal import Decimal

User = get_user_model()


# ─── Accounts Tests ──────────────────────────────────────────────────────────

class UserRegistrationTest(APITestCase):
    def test_register_customer(self):
        payload = {
            'email': 'test@example.com',
            'first_name': 'Test',
            'last_name': 'User',
            'password': 'StrongPass123!',
            'password2': 'StrongPass123!',
            'role': 'customer',
        }
        response = self.client.post('/api/auth/register/', payload)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('tokens', response.data)
        self.assertIn('user', response.data)
        self.assertEqual(response.data['user']['email'], 'test@example.com')

    def test_register_password_mismatch(self):
        payload = {
            'email': 'test2@example.com',
            'first_name': 'Test',
            'last_name': 'User',
            'password': 'StrongPass123!',
            'password2': 'WrongPass123!',
            'role': 'customer',
        }
        response = self.client.post('/api/auth/register/', payload)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_register_duplicate_email(self):
        User.objects.create_user(
            email='dup@example.com', first_name='A', last_name='B',
            password='Pass123!', role='customer'
        )
        payload = {
            'email': 'dup@example.com',
            'first_name': 'C', 'last_name': 'D',
            'password': 'Pass123!', 'password2': 'Pass123!',
            'role': 'customer',
        }
        response = self.client.post('/api/auth/register/', payload)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_register_seller(self):
        payload = {
            'email': 'seller@example.com',
            'first_name': 'Seller', 'last_name': 'One',
            'password': 'StrongPass123!', 'password2': 'StrongPass123!',
            'role': 'seller',
        }
        response = self.client.post('/api/auth/register/', payload)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['user']['role'], 'seller')


class UserLoginTest(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email='login@example.com', first_name='Login', last_name='Test',
            password='TestPass123!', role='customer'
        )

    def test_login_success(self):
        response = self.client.post('/api/auth/login/', {
            'email': 'login@example.com', 'password': 'TestPass123!'
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_login_wrong_password(self):
        response = self.client.post('/api/auth/login/', {
            'email': 'login@example.com', 'password': 'WrongPass!'
        })
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_nonexistent_user(self):
        response = self.client.post('/api/auth/login/', {
            'email': 'nobody@example.com', 'password': 'Pass123!'
        })
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)


class ProfileTest(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email='profile@example.com', first_name='Profile', last_name='User',
            password='TestPass123!', role='customer'
        )
        self.client.force_authenticate(user=self.user)

    def test_get_profile(self):
        response = self.client.get('/api/profile/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['email'], 'profile@example.com')

    def test_update_profile(self):
        response = self.client.patch('/api/profile/', {'first_name': 'Updated'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['first_name'], 'Updated')

    def test_profile_unauthenticated(self):
        self.client.logout()
        self.client.force_authenticate(user=None)
        response = self.client.get('/api/profile/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)


class AddressTest(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email='addr@example.com', first_name='Addr', last_name='User',
            password='TestPass123!', role='customer'
        )
        self.client.force_authenticate(user=self.user)

    def test_create_address(self):
        payload = {
            'full_name': 'Test User', 'phone': '9876543210',
            'address_line1': '123 MG Road', 'city': 'Bangalore',
            'state': 'Karnataka', 'postal_code': '560001', 'address_type': 'home',
        }
        response = self.client.post('/api/addresses/', payload)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['city'], 'Bangalore')

    def test_list_addresses(self):
        from accounts.models import Address
        Address.objects.create(
            user=self.user, full_name='Test', phone='9999999999',
            address_line1='456 Park St', city='Mumbai', state='Maharashtra',
            postal_code='400001', address_type='home'
        )
        response = self.client.get('/api/addresses/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)


# ─── Products Tests ──────────────────────────────────────────────────────────

class CategoryTest(APITestCase):
    def test_list_categories_public(self):
        response = self.client.get('/api/categories/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_create_category_admin_only(self):
        payload = {'name': 'Test Cat', 'slug': 'test-cat', 'description': 'Test'}
        response = self.client.post('/api/categories/', payload)
        # Unauthenticated should fail
        self.assertIn(response.status_code, [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN])

    def test_create_category_as_admin(self):
        admin = User.objects.create_user(
            email='admin@test.com', first_name='Admin', last_name='User',
            password='Admin123!', role='admin', is_staff=True, is_superuser=True
        )
        self.client.force_authenticate(user=admin)
        payload = {'name': 'Electronics', 'slug': 'electronics-test', 'description': 'Gadgets'}
        response = self.client.post('/api/categories/', payload)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)


class ProductTest(APITestCase):
    def setUp(self):
        from products.models import Category, Brand
        self.seller = User.objects.create_user(
            email='seller@test.com', first_name='Seller', last_name='Test',
            password='Seller123!', role='seller'
        )
        self.category = Category.objects.create(name='Electronics', slug='electronics-t')
        self.brand = Brand.objects.create(name='TestBrand', slug='testbrand')

    def test_list_products_public(self):
        response = self.client.get('/api/products/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_create_product_as_seller(self):
        self.client.force_authenticate(user=self.seller)
        payload = {
            'name': 'Test Smartphone',
            'category': self.category.id,
            'brand': self.brand.id,
            'description': 'A great test smartphone with amazing features',
            'short_description': 'Great phone',
            'price': '29999.00',
            'stock': 100,
        }
        response = self.client.post('/api/products/', payload)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['name'], 'Test Smartphone')

    def test_create_product_unauthenticated(self):
        payload = {
            'name': 'Fail Product', 'category': self.category.id,
            'description': 'Should fail', 'price': '100', 'stock': 5,
        }
        response = self.client.post('/api/products/', payload)
        self.assertIn(response.status_code, [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN])

    def test_product_search(self):
        from products.models import Product
        Product.objects.create(
            seller=self.seller, category=self.category, name='iPhone 15',
            slug='iphone-15-t', description='Apple flagship', price=Decimal('99999'),
            stock=10
        )
        response = self.client.get('/api/products/?search=iPhone')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get('results', response.data)
        names = [p['name'] for p in results]
        self.assertTrue(any('iPhone' in n for n in names))

    def test_product_filter_by_category(self):
        response = self.client.get(f'/api/products/?category={self.category.slug}')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_product_filter_price_range(self):
        response = self.client.get('/api/products/?min_price=100&max_price=5000')
        self.assertEqual(response.status_code, status.HTTP_200_OK)


# ─── Cart Tests ──────────────────────────────────────────────────────────────

class CartTest(APITestCase):
    def setUp(self):
        from products.models import Category, Product
        self.user = User.objects.create_user(
            email='cart@test.com', first_name='Cart', last_name='User',
            password='Cart123!', role='customer'
        )
        self.seller = User.objects.create_user(
            email='cartseller@test.com', first_name='CS', last_name='Seller',
            password='Seller123!', role='seller'
        )
        cat = Category.objects.create(name='Test', slug='test-cart')
        self.product = Product.objects.create(
            seller=self.seller, category=cat, name='Cart Product',
            slug='cart-product', description='For cart testing',
            price=Decimal('999'), stock=50
        )
        self.client.force_authenticate(user=self.user)

    def test_get_cart(self):
        response = self.client.get('/api/cart/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('items', response.data)

    def test_add_to_cart(self):
        response = self.client.post('/api/cart/add/', {
            'product_id': self.product.id, 'quantity': 2
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['items']), 1)
        self.assertEqual(response.data['items'][0]['quantity'], 2)

    def test_add_to_cart_unauthenticated(self):
        self.client.force_authenticate(user=None)
        response = self.client.post('/api/cart/add/', {'product_id': self.product.id, 'quantity': 1})
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_add_exceeds_stock(self):
        response = self.client.post('/api/cart/add/', {
            'product_id': self.product.id, 'quantity': 999
        })
        # Should cap at stock level, not error
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertLessEqual(response.data['items'][0]['quantity'], self.product.stock)

    def test_remove_from_cart(self):
        add = self.client.post('/api/cart/add/', {'product_id': self.product.id, 'quantity': 1})
        item_id = add.data['items'][0]['id']
        response = self.client.delete(f'/api/cart/remove/{item_id}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['items']), 0)

    def test_update_cart_quantity(self):
        add = self.client.post('/api/cart/add/', {'product_id': self.product.id, 'quantity': 1})
        item_id = add.data['items'][0]['id']
        response = self.client.put(f'/api/cart/update/{item_id}/', {'quantity': 3})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['items'][0]['quantity'], 3)


# ─── Wishlist Tests ──────────────────────────────────────────────────────────

class WishlistTest(APITestCase):
    def setUp(self):
        from products.models import Category, Product
        self.user = User.objects.create_user(
            email='wish@test.com', first_name='Wish', last_name='User',
            password='Wish123!', role='customer'
        )
        self.seller = User.objects.create_user(
            email='wishseller@test.com', first_name='WS', last_name='Seller',
            password='Seller123!', role='seller'
        )
        cat = Category.objects.create(name='WishCat', slug='wish-cat')
        self.product = Product.objects.create(
            seller=self.seller, category=cat, name='Wish Product',
            slug='wish-product', description='For wishlist testing',
            price=Decimal('1999'), stock=20
        )
        self.client.force_authenticate(user=self.user)

    def test_get_wishlist(self):
        response = self.client.get('/api/wishlist/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_add_to_wishlist(self):
        response = self.client.post('/api/wishlist/toggle/', {'product_id': self.product.id})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['added'])

    def test_remove_from_wishlist(self):
        self.client.post('/api/wishlist/toggle/', {'product_id': self.product.id})
        response = self.client.post('/api/wishlist/toggle/', {'product_id': self.product.id})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(response.data['added'])


# ─── Order Tests ─────────────────────────────────────────────────────────────

class OrderTest(APITestCase):
    def setUp(self):
        from products.models import Category, Product
        from accounts.models import Address
        from carts.models import Cart, CartItem
        self.user = User.objects.create_user(
            email='order@test.com', first_name='Order', last_name='User',
            password='Order123!', role='customer'
        )
        self.seller = User.objects.create_user(
            email='orderseller@test.com', first_name='OS', last_name='Seller',
            password='Seller123!', role='seller'
        )
        cat = Category.objects.create(name='OrderCat', slug='order-cat')
        self.product = Product.objects.create(
            seller=self.seller, category=cat, name='Order Product',
            slug='order-product', description='For order testing',
            price=Decimal('599'), stock=100
        )
        self.address = Address.objects.create(
            user=self.user, full_name='Order User', phone='9876543210',
            address_line1='123 Test St', city='Chennai', state='Tamil Nadu',
            postal_code='600001', address_type='home', is_default=True
        )
        # Add item to cart
        cart = Cart.objects.create(user=self.user)
        CartItem.objects.create(cart=cart, product=self.product, quantity=2)
        self.client.force_authenticate(user=self.user)

    def test_create_order(self):
        response = self.client.post('/api/orders/create/', {'address_id': self.address.id})
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('order_number', response.data)
        self.assertEqual(len(response.data['items']), 1)

    def test_list_orders(self):
        self.client.post('/api/orders/create/', {'address_id': self.address.id})
        response = self.client.get('/api/orders/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_create_order_empty_cart(self):
        from carts.models import Cart, CartItem
        Cart.objects.filter(user=self.user).delete()
        response = self.client.post('/api/orders/create/', {'address_id': self.address.id})
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_order_reduces_stock(self):
        initial_stock = self.product.stock
        self.client.post('/api/orders/create/', {'address_id': self.address.id})
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, initial_stock - 2)

    def test_cancel_order(self):
        order_resp = self.client.post('/api/orders/create/', {'address_id': self.address.id})
        order_id = order_resp.data['id']
        response = self.client.post(f'/api/orders/{order_id}/cancel/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['order']['status'], 'cancelled')


# ─── Review Tests ────────────────────────────────────────────────────────────

class ReviewTest(APITestCase):
    def setUp(self):
        from products.models import Category, Product
        self.user = User.objects.create_user(
            email='review@test.com', first_name='Review', last_name='User',
            password='Review123!', role='customer'
        )
        self.seller = User.objects.create_user(
            email='reviewseller@test.com', first_name='RS', last_name='Seller',
            password='Seller123!', role='seller'
        )
        cat = Category.objects.create(name='ReviewCat', slug='review-cat')
        self.product = Product.objects.create(
            seller=self.seller, category=cat, name='Review Product',
            slug='review-product', description='For review testing',
            price=Decimal('1499'), stock=30
        )
        self.client.force_authenticate(user=self.user)

    def test_list_reviews_public(self):
        response = self.client.get(f'/api/products/{self.product.id}/reviews/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_create_review(self):
        response = self.client.post(f'/api/products/{self.product.id}/reviews/', {
            'rating': 5, 'title': 'Amazing!', 'body': 'Best product ever, highly recommend!'
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['rating'], 5)

    def test_review_updates_product_rating(self):
        self.client.post(f'/api/products/{self.product.id}/reviews/', {
            'rating': 4, 'title': 'Good', 'body': 'Pretty good product overall'
        })
        self.product.refresh_from_db()
        self.assertEqual(float(self.product.average_rating), 4.0)
        self.assertEqual(self.product.review_count, 1)

    def test_duplicate_review_rejected(self):
        self.client.post(f'/api/products/{self.product.id}/reviews/', {
            'rating': 5, 'title': 'First', 'body': 'First review of this product'
        })
        response = self.client.post(f'/api/products/{self.product.id}/reviews/', {
            'rating': 3, 'title': 'Second', 'body': 'Trying to review again'
        })
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
