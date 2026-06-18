# 🛒 ShopSphere — Production-Grade E-Commerce Platform

A full-stack e-commerce platform built with **Django REST Framework** + **React.js**, inspired by Amazon. Features JWT authentication, three user roles, Razorpay payments, and 35+ seed products.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Django 4.2, Django REST Framework, SimpleJWT |
| Frontend | React 18, Redux Toolkit, Bootstrap 5 |
| Database | MySQL 8.0 |
| Cache/Queue | Redis + Celery |
| Payments | Razorpay |
| Docs | Swagger (drf-yasg) |
| Deploy | Docker + Nginx + Gunicorn |

---

## 👥 User Roles

| Role | Access |
|------|--------|
| **Customer** | Browse, cart, wishlist, checkout, orders, reviews |
| **Seller** | Dashboard, product management, order fulfillment |
| **Admin** | Full platform control, analytics, user management |

**Demo credentials (after seeding):**
- Admin: `admin@shopsphere.com` / `Admin@123`
- Seller: `seller@shopsphere.com` / `Seller@123`
- Customer: `customer@shopsphere.com` / `Customer@123`

---

## 📁 Project Structure

```
shopsphere/
├── backend/                    # Django project
│   ├── shopsphere/             # Project config (settings, urls, celery)
│   ├── accounts/               # Users, addresses, profiles
│   ├── products/               # Products, categories, brands, wishlist
│   ├── carts/                  # Shopping cart
│   ├── orders/                 # Order management
│   ├── payments/               # Razorpay integration
│   ├── reviews/                # Product reviews & ratings
│   ├── notifications/          # User notifications
│   ├── analytics/              # Dashboard analytics
│   ├── tests.py                # Full test suite (30+ tests)
│   ├── manage.py
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/                   # React project
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   │   └── common/         # Navbar, Footer, ProductCard
│   │   ├── pages/
│   │   │   ├── auth/           # Login, Register, ForgotPassword, ResetPassword
│   │   │   ├── customer/       # Home, Products, Cart, Checkout, Wishlist, Orders, Profile
│   │   │   ├── seller/         # Dashboard, Products, Orders, Add/Edit Product
│   │   │   └── admin/          # Dashboard, Users, Products, Orders, Categories, Brands
│   │   ├── redux/
│   │   │   ├── store.js
│   │   │   └── slices/         # auth, cart, product, wishlist, order, notification
│   │   ├── services/           # Axios API service
│   │   ├── layouts/            # MainLayout, DashboardLayout
│   │   └── routes/             # PrivateRoute, RoleRoute guards
│   ├── public/index.html       # Includes Razorpay script
│   ├── package.json
│   └── Dockerfile
└── docker-compose.yml
```

---

## ⚙️ Local Setup (Windows / PowerShell — No Docker)

### Prerequisites
- Python 3.11+
- Node.js 18+
- MySQL 8.0
- Redis (use [Memurai](https://www.memurai.com/) on Windows)

### 1. MySQL — Create database

```sql
CREATE DATABASE shopsphere_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend setup

```powershell
cd shopsphere\backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
copy .env.example .env
# Edit .env with your MySQL password and other settings

# Run migrations
python manage.py migrate

# Seed database with 35+ products and demo users
python manage.py seed_data

# Start development server
python manage.py runserver
```

Backend runs at: http://localhost:8000
Swagger docs: http://localhost:8000/swagger/

### 3. Frontend setup

```powershell
cd shopsphere\frontend

# Install dependencies
npm install

# Start development server
npm start
```

Frontend runs at: http://localhost:3000

### 4. Optional: Celery (for background tasks)

```powershell
# In a separate terminal (with venv activated)
cd shopsphere\backend
celery -A shopsphere worker --loglevel=info --pool=solo
```

---

## 🐳 Docker Setup (Recommended)

```bash
# Clone and navigate
cd shopsphere

# Copy env file
cp backend/.env.example backend/.env
# Edit backend/.env if needed

# Start all services
docker-compose up --build

# Access
# Frontend:  http://localhost:3000
# Backend:   http://localhost:8000
# Swagger:   http://localhost:8000/swagger/
```

The Docker setup automatically:
- Runs database migrations
- Seeds 35+ products and demo users
- Starts Gunicorn (Django), Celery worker, React (Nginx)

---

## 📦 Seed Products (35+ items)

| Category | Products |
|----------|----------|
| Smartphones | Samsung Galaxy S24 Ultra, iPhone 15 Pro Max, OnePlus 12, Galaxy A54 |
| Laptops | MacBook Air M2, Samsung Galaxy Book3 Pro 360 |
| Audio | Sony WH-1000XM5, boAt Airdopes 141, Sony WF-1000XM5, Philips Speaker |
| Men's Fashion | Levi's 511 Jeans, Nike Dri-FIT T-Shirt, Adidas Track Pants |
| Women's Fashion | Adidas Ultraboost 22 Shoes |
| Home & Kitchen | Prestige Mixer, Milton Bottle, Philips Air Fryer, Prestige Kettle, Milton Casseroles, Prestige Cooker |
| Books | Atomic Habits, Psychology of Money, Rich Dad Poor Dad, Zero to One, Think and Grow Rich |
| Sports | Wildcraft Backpack, Nike Pegasus 40, Adidas Predator Cleats, Nike Metcon 8 |
| Beauty | Lakme Lipstick, Lakme Foundation, Lakme Sunscreen |
| Toys | LEGO City Police Station, LEGO Technic Ferrari |
| Electronics | Samsung 55" QLED TV, Sony Alpha a7 III, Philips Hue Starter Kit |

---

## 🔌 REST API Reference

### Auth
```
POST /api/auth/register/        — Register new user
POST /api/auth/login/           — Login (returns JWT)
POST /api/auth/logout/          — Logout (blacklists token)
POST /api/auth/token/refresh/   — Refresh access token
POST /api/auth/forgot-password/ — Send reset email
POST /api/auth/reset-password/  — Reset with token
```

### Profile
```
GET/PATCH /api/profile/                 — View/update profile
PUT       /api/profile/change-password/ — Change password
GET/POST  /api/addresses/               — List/create addresses
GET/PUT/DELETE /api/addresses/{id}/     — Manage address
```

### Products
```
GET  /api/products/              — List products (with filters)
GET  /api/products/{slug}/       — Product detail
POST /api/products/              — Create product (seller/admin)
PATCH /api/products/{slug}/      — Update product
DELETE /api/products/{slug}/     — Delete product
GET  /api/products/featured/     — Featured products
POST /api/products/{slug}/upload_image/ — Upload images
GET  /api/categories/            — List categories
GET  /api/brands/                — List brands
```

### Cart
```
GET    /api/cart/                  — View cart
POST   /api/cart/add/              — Add item
PUT    /api/cart/update/{id}/      — Update quantity
DELETE /api/cart/remove/{id}/      — Remove item
DELETE /api/cart/clear/            — Clear cart
```

### Wishlist
```
GET  /api/wishlist/         — View wishlist
POST /api/wishlist/toggle/  — Add/remove product
```

### Orders
```
GET  /api/orders/              — List orders
POST /api/orders/create/       — Place order
GET  /api/orders/{id}/         — Order detail
POST /api/orders/{id}/cancel/  — Cancel order
PATCH /api/orders/{id}/status/ — Update status (seller/admin)
```

### Payments
```
POST /api/payments/create/  — Create Razorpay order
POST /api/payments/verify/  — Verify payment signature
```

### Reviews
```
GET/POST /api/products/{id}/reviews/  — List/create reviews
PATCH/DELETE /api/reviews/{id}/       — Edit/delete review
```

### Analytics
```
GET /api/analytics/admin/   — Admin dashboard stats
GET /api/analytics/seller/  — Seller dashboard stats
```

---

## 🧪 Running Tests

```powershell
cd shopsphere\backend
venv\Scripts\activate

# Run all tests
python manage.py test tests

# With pytest
pytest tests.py -v

# With coverage
coverage run -m pytest tests.py
coverage report
coverage html  # Opens htmlcov/index.html
```

---

## 💳 Razorpay Setup

1. Create account at [razorpay.com](https://razorpay.com)
2. Get test keys from Dashboard → Settings → API Keys
3. Add to `.env`:
   ```
   RAZORPAY_KEY_ID=rzp_test_xxxxxx
   RAZORPAY_KEY_SECRET=xxxxxx
   ```
4. Use test card: `4111 1111 1111 1111`, any future expiry, any CVV

---

## 🔍 Product Filters (Query Params)

```
/api/products/?search=samsung          — Full-text search
/api/products/?category=smartphones    — Filter by category slug
/api/products/?brand=apple             — Filter by brand slug
/api/products/?min_price=1000&max_price=50000  — Price range
/api/products/?min_rating=4            — Minimum rating
/api/products/?in_stock=true           — In-stock only
/api/products/?featured=true           — Featured only
/api/products/?ordering=-price         — Sort (price, -price, average_rating, -created_at)
/api/products/?page=2                  — Pagination (12 per page)
```

---

## 🌐 Deployment Guide

### Backend (AWS EC2)

```bash
# Install deps
sudo apt update && sudo apt install -y python3-pip mysql-client nginx

# Clone repo and setup
git clone <your-repo> && cd shopsphere/backend
pip install -r requirements.txt
cp .env.example .env && nano .env  # Add production values

python manage.py migrate
python manage.py collectstatic --noinput
python manage.py seed_data

# Gunicorn systemd service
sudo nano /etc/systemd/system/shopsphere.service
# [Service]
# ExecStart=/path/to/venv/bin/gunicorn shopsphere.wsgi:application --bind 0.0.0.0:8000 --workers 3

sudo systemctl start shopsphere && sudo systemctl enable shopsphere
```

### Frontend (Vercel)

```bash
cd shopsphere/frontend
# Set environment variable in Vercel dashboard:
# REACT_APP_API_URL = https://your-backend-domain.com/api
vercel --prod
```

---

## 📧 Email Configuration (Gmail)

1. Enable 2FA on Gmail
2. Generate App Password: Google Account → Security → App Passwords
3. Add to `.env`:
   ```
   EMAIL_HOST_USER=your@gmail.com
   EMAIL_HOST_PASSWORD=xxxx-xxxx-xxxx-xxxx
   ```

---

## 🔒 Security Features

- JWT with refresh token rotation & blacklisting
- Password hashing (PBKDF2)
- CORS headers
- Rate limiting (100 req/day anon, 1000 req/day user)
- Role-based access control
- Input validation via DRF serializers
- SQL injection protection via Django ORM
- CSRF protection

---

*Built with ❤️ — ShopSphere v1.0*
