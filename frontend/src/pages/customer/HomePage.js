import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts, fetchCategories } from '../../redux/slices/productSlice';
import { fetchCart } from '../../redux/slices/cartSlice';
import { fetchWishlist } from '../../redux/slices/wishlistSlice';
import ProductCard from '../../components/common/ProductCard';

const HERO_SLIDES = [
  { bg: 'linear-gradient(135deg, #232f3e 0%, #37475a 100%)', badge: '🔥 Hot Deal', title: 'Galaxy S24 Ultra 5G', sub: 'Up to ₹15,000 off on Samsung flagship phones', btnLabel: 'Shop Smartphones', link: '/products?category=smartphones', img: '📱' },
  { bg: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)', badge: '⚡ Flash Sale', title: 'Apple MacBook Air M2', sub: 'Starts at ₹1,04,900 — Free delivery today', btnLabel: 'Shop Laptops', link: '/products?category=laptops', img: '💻' },
  { bg: 'linear-gradient(135deg, #0f3460 0%, #533483 100%)', badge: '🎧 Best Seller', title: 'Sony WH-1000XM5', sub: 'Industry-leading noise cancellation headphones', btnLabel: 'Shop Audio', link: '/products?category=audio', img: '🎧' },
];

const DEAL_CATEGORIES = [
  { icon: '📱', label: 'Smartphones', link: '/products?category=smartphones', color: '#FF6B35' },
  { icon: '💻', label: 'Laptops', link: '/products?category=laptops', color: '#2EC4B6' },
  { icon: '🎧', label: 'Audio', link: '/products?category=audio', color: '#9B59B6' },
  { icon: '👗', label: 'Fashion', link: '/products?category=fashion', color: '#E91E63' },
  { icon: '🏠', label: 'Home', link: '/products?category=home-kitchen', color: '#4CAF50' },
  { icon: '📚', label: 'Books', link: '/products?category=books', color: '#FF9800' },
  { icon: '⚽', label: 'Sports', link: '/products?category=sports-fitness', color: '#03A9F4' },
  { icon: '💄', label: 'Beauty', link: '/products?category=beauty', color: '#E91E63' },
  { icon: '🧸', label: 'Toys', link: '/products?category=toys', color: '#FFC107' },
];

export default function HomePage() {
  const dispatch = useDispatch();
  const { list: products, loading } = useSelector((s) => s.products);
  const { isAuthenticated } = useSelector((s) => s.auth);
  const [slide, setSlide] = React.useState(0);

  useEffect(() => {
    // Load featured products using main products list with is_featured filter
    dispatch(fetchProducts({ page_size: 8, ordering: '-average_rating' }));
    dispatch(fetchCategories());
    if (isAuthenticated) {
      dispatch(fetchCart());
      dispatch(fetchWishlist());
    }
    const timer = setInterval(() => setSlide((prev) => (prev + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(timer);
  }, [dispatch, isAuthenticated]);

  const current = HERO_SLIDES[slide];
  const featuredProducts = products.filter(p => p.is_featured).slice(0, 8);
  const displayProducts = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 8);

  return (
    <div>
      {/* Hero Banner */}
      <div
        style={{ background: current.bg, minHeight: 340, transition: 'background 0.8s', position: 'relative' }}
        className="d-flex align-items-center py-5"
      >
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-7">
              <span className="badge bg-warning text-dark mb-3 px-3 py-2 fs-6">{current.badge}</span>
              <h1 className="text-white display-5 fw-bold mb-3">{current.title}</h1>
              <p className="text-white-50 fs-5 mb-4">{current.sub}</p>
              <div className="d-flex gap-3">
                <Link to={current.link} className="btn btn-warning btn-lg fw-bold px-4">
                  {current.btnLabel}
                </Link>
                <Link to="/products" className="btn btn-outline-light btn-lg px-4">
                  Browse All
                </Link>
              </div>
            </div>
            <div className="col-md-5 text-center d-none d-md-block">
              <div style={{ fontSize: 140 }}>{current.img}</div>
            </div>
          </div>
        </div>
        {/* Slide dots */}
        <div className="position-absolute bottom-0 start-50 translate-middle-x pb-3 d-flex gap-2">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setSlide(i)}
              className="border-0 rounded-circle p-0"
              style={{ width: 10, height: 10, background: i === slide ? '#ffc107' : 'rgba(255,255,255,0.4)', cursor: 'pointer' }}
            />
          ))}
        </div>
      </div>

      {/* Category pills */}
      <div className="bg-white py-4 shadow-sm">
        <div className="container">
          <div className="d-flex gap-3 overflow-auto pb-2" style={{ scrollbarWidth: 'none' }}>
            {DEAL_CATEGORIES.map((cat) => (
              <Link
                key={cat.label}
                to={cat.link}
                className="text-decoration-none d-flex flex-column align-items-center flex-shrink-0"
                style={{ minWidth: 80 }}
              >
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center mb-1"
                  style={{ width: 56, height: 56, background: cat.color + '20', fontSize: 24 }}
                >
                  {cat.icon}
                </div>
                <span className="small fw-semibold text-dark">{cat.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Deal banners */}
      <div className="container mt-4">
        <div className="row g-3">
          <div className="col-md-4">
            <div className="rounded-3 p-4 h-100 d-flex flex-column justify-content-between"
              style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
              <div>
                <span className="badge bg-white text-dark mb-2">Limited Time</span>
                <h4 className="text-white fw-bold">Deal of the Day</h4>
                <p className="text-white-50">Sony Noise Cancelling Headphones at ₹19,990</p>
              </div>
              <Link to="/products?category=audio" className="btn btn-sm align-self-start"
                style={{ background: 'white', color: '#764ba2', fontWeight: 600 }}>
                Shop Now →
              </Link>
            </div>
          </div>
          <div className="col-md-4">
            <div className="rounded-3 p-4 h-100 d-flex flex-column justify-content-between"
              style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
              <div>
                <span className="badge bg-white text-dark mb-2">New Arrivals</span>
                <h4 className="text-white fw-bold">Fashion Sale</h4>
                <p className="text-white-50">Up to 40% off on Nike, Adidas & Levi's</p>
              </div>
              <Link to="/products?category=fashion" className="btn btn-sm align-self-start"
                style={{ background: 'white', color: '#f5576c', fontWeight: 600 }}>
                Explore →
              </Link>
            </div>
          </div>
          <div className="col-md-4">
            <div className="rounded-3 p-4 h-100 d-flex flex-column justify-content-between"
              style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
              <div>
                <span className="badge bg-white text-dark mb-2">Best Sellers</span>
                <h4 className="text-white fw-bold">Books Under ₹349</h4>
                <p className="text-white-50">Atomic Habits, Psychology of Money & more</p>
              </div>
              <Link to="/products?category=books" className="btn btn-sm align-self-start"
                style={{ background: 'white', color: '#0288d1', fontWeight: 600 }}>
                Browse →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Products */}
      <div className="container mt-5 mb-5">
        <div className="d-flex align-items-center justify-content-between mb-4">
          <div>
            <h2 className="fw-bold mb-0">⭐ Featured Products</h2>
            <p className="text-muted small mb-0">Hand-picked top sellers just for you</p>
          </div>
          <Link to="/products" className="btn btn-outline-warning">
            View All <i className="bi bi-arrow-right ms-1"></i>
          </Link>
        </div>

        {loading ? (
          <div className="row row-cols-2 row-cols-sm-3 row-cols-lg-4 g-3">
            {[1,2,3,4,5,6,7,8].map((i) => (
              <div key={i} className="col">
                <div className="card border-0 shadow-sm h-100" style={{ borderRadius: 8 }}>
                  <div className="placeholder-glow">
                    <div className="placeholder bg-secondary w-100" style={{ height: 200, borderRadius: '8px 8px 0 0' }}></div>
                  </div>
                  <div className="card-body">
                    <p className="placeholder-glow mb-2">
                      <span className="placeholder col-8 bg-secondary"></span>
                    </p>
                    <p className="placeholder-glow mb-2">
                      <span className="placeholder col-6 bg-secondary"></span>
                    </p>
                    <p className="placeholder-glow">
                      <span className="placeholder col-4 bg-warning"></span>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : displayProducts.length === 0 ? (
          <div className="text-center py-5">
            <div style={{ fontSize: 60 }}>🛍️</div>
            <h5 className="text-muted mt-3">No products found</h5>
            <Link to="/products" className="btn btn-warning mt-2">Browse All Products</Link>
          </div>
        ) : (
          <div className="row row-cols-2 row-cols-sm-3 row-cols-lg-4 g-3">
            {displayProducts.map((product) => (
              <div key={product.id} className="col">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Shop by Category */}
      <div className="bg-white py-5">
        <div className="container">
          <h2 className="fw-bold mb-4 text-center">🛍️ Shop by Category</h2>
          <div className="row g-3">
            {[
              { icon: '📱', label: 'Smartphones', link: '/products?category=smartphones', color: '#FF6B35', count: '12+ Products' },
              { icon: '💻', label: 'Laptops', link: '/products?category=laptops', color: '#2EC4B6', count: '10+ Products' },
              { icon: '🎧', label: 'Audio', link: '/products?category=audio', color: '#9B59B6', count: '12+ Products' },
              { icon: '👔', label: "Men's Fashion", link: '/products?category=mens-clothing', color: '#3498DB', count: '12+ Products' },
              { icon: '👗', label: "Women's Fashion", link: '/products?category=womens-clothing', color: '#E91E63', count: '12+ Products' },
              { icon: '🏠', label: 'Home & Kitchen', link: '/products?category=home-kitchen', color: '#4CAF50', count: '12+ Products' },
              { icon: '📚', label: 'Books', link: '/products?category=books', color: '#FF9800', count: '12+ Products' },
              { icon: '⚽', label: 'Sports', link: '/products?category=sports-fitness', color: '#03A9F4', count: '12+ Products' },
              { icon: '💄', label: 'Beauty', link: '/products?category=beauty', color: '#E91E63', count: '12+ Products' },
              { icon: '🧸', label: 'Toys', link: '/products?category=toys', color: '#FFC107', count: '10+ Products' },
            ].map((cat) => (
              <div key={cat.label} className="col-6 col-md-4 col-lg-2">
                <Link to={cat.link} className="text-decoration-none">
                  <div className="card border-0 shadow-sm text-center p-3 h-100"
                    style={{ transition: 'transform 0.2s, box-shadow 0.2s', cursor: 'pointer' }}
                    onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = ''; }}
                  >
                    <div className="rounded-circle mx-auto mb-2 d-flex align-items-center justify-content-center"
                      style={{ width: 60, height: 60, background: cat.color + '20', fontSize: 28 }}>
                      {cat.icon}
                    </div>
                    <div className="fw-semibold small text-dark">{cat.label}</div>
                    <div className="text-muted" style={{ fontSize: 11 }}>{cat.count}</div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Why ShopSphere */}
      <div style={{ background: '#f8f9fa' }} className="py-5">
        <div className="container">
          <h2 className="text-center fw-bold mb-4">Why Shop with Us?</h2>
          <div className="row g-4 text-center">
            {[
              { icon: '🚚', title: 'Free Delivery', desc: 'On orders above ₹499 across India' },
              { icon: '🔒', title: 'Secure Payment', desc: 'Razorpay-powered 100% safe checkout' },
              { icon: '🔄', title: 'Easy Returns', desc: '7-day hassle-free return policy' },
              { icon: '⭐', title: '5-Star Support', desc: '24/7 customer service team' },
            ].map((f) => (
              <div key={f.title} className="col-6 col-md-3">
                <div className="card border-0 shadow-sm h-100 py-4">
                  <div className="card-body">
                    <div style={{ fontSize: 40 }} className="mb-2">{f.icon}</div>
                    <h6 className="fw-bold">{f.title}</h6>
                    <p className="text-muted small mb-0">{f.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}