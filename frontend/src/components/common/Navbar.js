import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logoutUser } from '../../redux/slices/authSlice';
import { toast } from 'react-toastify';

export default function Navbar() {
  const { isAuthenticated, user } = useSelector((s) => s.auth);
  const { total_items } = useSelector((s) => s.cart);
  const { product_count: wishlistCount } = useSelector((s) => s.wishlist);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/products?search=${encodeURIComponent(search.trim())}`);
    }
  };

  const handleLogout = async () => {
    await dispatch(logoutUser());
    toast.success('Logged out successfully');
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return null;
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'seller') return '/seller/dashboard';
    return '/profile';
  };

  return (
    <>
      {/* Top bar */}
      <div style={{ background: '#131921' }} className="py-1 px-3 d-none d-md-flex align-items-center justify-content-between">
        <span className="text-white-50 small">Free delivery on orders above ₹499</span>
        <div className="d-flex gap-3">
          <Link to="/seller/dashboard" className="text-white-50 small text-decoration-none">Sell on ShopSphere</Link>
          <Link to="/orders" className="text-white-50 small text-decoration-none">Track Order</Link>
        </div>
      </div>

      {/* Main navbar */}
      <nav className="navbar navbar-expand-lg sticky-top" style={{ background: '#232f3e' }}>
        <div className="container-fluid px-3">
          {/* Brand */}
          <Link to="/" className="navbar-brand text-warning fw-bold fs-4 me-3">
            🛒 ShopSphere
          </Link>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="d-flex flex-grow-1 me-3">
            <div className="input-group">
              <input
                type="text"
                className="form-control"
                placeholder="Search products, brands, categories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ borderRadius: '4px 0 0 4px' }}
              />
              <button
                type="submit"
                className="btn btn-warning px-3"
                style={{ borderRadius: '0 4px 4px 0' }}
              >
                <i className="bi bi-search"></i>
              </button>
            </div>
          </form>

          {/* Right side */}
          <div className="d-flex align-items-center gap-2">
            {/* Auth */}
            {isAuthenticated ? (
              <div className="dropdown">
                <button
                  className="btn btn-link text-white text-decoration-none dropdown-toggle d-flex align-items-center gap-1"
                  data-bs-toggle="dropdown"
                >
                  <i className="bi bi-person-circle fs-5"></i>
                  <span className="d-none d-lg-inline small">{user?.first_name}</span>
                </button>
                <ul className="dropdown-menu dropdown-menu-end shadow">
                  <li><span className="dropdown-item-text text-muted small">Signed in as <strong>{user?.email}</strong></span></li>
                  <li><hr className="dropdown-divider" /></li>
                  <li><Link className="dropdown-item" to={getDashboardLink()}>
                    <i className="bi bi-speedometer2 me-2"></i>Dashboard
                  </Link></li>
                  <li><Link className="dropdown-item" to="/profile">
                    <i className="bi bi-person me-2"></i>My Profile
                  </Link></li>
                  <li><Link className="dropdown-item" to="/orders">
                    <i className="bi bi-receipt me-2"></i>My Orders
                  </Link></li>
                  <li><hr className="dropdown-divider" /></li>
                  <li><button className="dropdown-item text-danger" onClick={handleLogout}>
                    <i className="bi bi-box-arrow-right me-2"></i>Logout
                  </button></li>
                </ul>
              </div>
            ) : (
              <div className="d-flex gap-1">
                <Link to="/login" className="btn btn-outline-light btn-sm">Login</Link>
                <Link to="/register" className="btn btn-warning btn-sm">Sign Up</Link>
              </div>
            )}

            {/* Wishlist */}
            {isAuthenticated && (
              <Link to="/wishlist" className="btn btn-link text-white position-relative p-2">
                <i className="bi bi-heart fs-5"></i>
                {wishlistCount > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: 10 }}>
                    {wishlistCount}
                  </span>
                )}
              </Link>
            )}

            {/* Cart */}
            <Link to="/cart" className="btn btn-link text-white position-relative p-2">
              <i className="bi bi-cart3 fs-5"></i>
              {total_items > 0 && (
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-warning text-dark" style={{ fontSize: 10 }}>
                  {total_items}
                </span>
              )}
            </Link>
          </div>
        </div>
      </nav>

      {/* Category mega nav */}
      <nav className="navbar navbar-expand-lg py-1" style={{ background: '#37475a' }}>
        <div className="container-fluid px-3">
          <button className="navbar-toggler btn btn-sm btn-outline-light" data-bs-toggle="collapse" data-bs-target="#categoryNav">
            <i className="bi bi-list"></i>
          </button>
          <div className="collapse navbar-collapse" id="categoryNav">
            <ul className="navbar-nav gap-1">
              {[
                { label: 'All Products', to: '/products' },
                { label: 'Electronics', to: '/products?category=electronics' },
                { label: 'Smartphones', to: '/products?category=smartphones' },
                { label: 'Laptops', to: '/products?category=laptops' },
                { label: 'Fashion', to: '/products?category=fashion' },
                { label: 'Home & Kitchen', to: '/products?category=home-kitchen' },
                { label: 'Books', to: '/products?category=books' },
                { label: 'Sports', to: '/products?category=sports-fitness' },
                { label: 'Beauty', to: '/products?category=beauty' },
                { label: 'Toys', to: '/products?category=toys' },
              ].map((item) => (
                <li className="nav-item" key={item.label}>
                  <Link
                    to={item.to}
                    className="nav-link text-white py-1 px-2 small"
                    style={{ whiteSpace: 'nowrap' }}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </nav>
    </>
  );
}
