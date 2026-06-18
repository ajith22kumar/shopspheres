import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../redux/slices/authSlice';

const SELLER_LINKS = [
  { to: '/seller/dashboard', icon: 'bi-speedometer2', label: 'Dashboard' },
  { to: '/seller/products', icon: 'bi-box-seam', label: 'Products' },
  { to: '/seller/products/add', icon: 'bi-plus-circle', label: 'Add Product' },
  { to: '/seller/orders', icon: 'bi-receipt', label: 'Orders' },
];

const ADMIN_LINKS = [
  { to: '/admin/dashboard', icon: 'bi-speedometer2', label: 'Dashboard' },
  { to: '/admin/users', icon: 'bi-people', label: 'Users' },
  { to: '/admin/products', icon: 'bi-box-seam', label: 'Products' },
  { to: '/admin/orders', icon: 'bi-receipt', label: 'Orders' },
  { to: '/admin/categories', icon: 'bi-tags', label: 'Categories' },
  { to: '/admin/brands', icon: 'bi-award', label: 'Brands' },
];

export default function DashboardLayout({ role }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const links = role === 'admin' ? ADMIN_LINKS : SELLER_LINKS;

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  return (
    <div className="d-flex" style={{ minHeight: '100vh', background: '#f8f9fa' }}>
      {/* Sidebar */}
      <div
        className="bg-dark text-white d-flex flex-column"
        style={{
          width: sidebarOpen ? 240 : 64,
          minHeight: '100vh',
          transition: 'width 0.2s',
          flexShrink: 0,
          position: 'sticky',
          top: 0,
        }}
      >
        {/* Logo */}
        <div className="d-flex align-items-center px-3 py-3 border-bottom border-secondary">
          <span className="fw-bold text-warning fs-5" style={{ whiteSpace: 'nowrap', overflow: 'hidden' }}>
            {sidebarOpen ? '🛒 ShopSphere' : '🛒'}
          </span>
          <button
            className="btn btn-sm btn-outline-secondary ms-auto"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <i className={`bi ${sidebarOpen ? 'bi-chevron-left' : 'bi-chevron-right'}`}></i>
          </button>
        </div>

        {/* Role badge */}
        {sidebarOpen && (
          <div className="px-3 py-2">
            <span className={`badge ${role === 'admin' ? 'bg-danger' : 'bg-success'} text-uppercase`}>
              {role}
            </span>
            <div className="small text-secondary mt-1 text-truncate">{user?.email}</div>
          </div>
        )}

        {/* Nav links */}
        <nav className="flex-grow-1 py-2">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `d-flex align-items-center px-3 py-2 text-decoration-none ${
                  isActive ? 'bg-primary text-white' : 'text-secondary'
                }`
              }
              style={{ gap: 12, whiteSpace: 'nowrap' }}
            >
              <i className={`bi ${link.icon} fs-5`}></i>
              {sidebarOpen && <span>{link.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Bottom actions */}
        <div className="border-top border-secondary py-2">
          <button
            className="btn btn-link text-secondary d-flex align-items-center px-3 py-2 w-100 text-decoration-none"
            onClick={() => navigate('/')}
            style={{ gap: 12 }}
          >
            <i className="bi bi-house fs-5"></i>
            {sidebarOpen && <span>Back to Shop</span>}
          </button>
          <button
            className="btn btn-link text-danger d-flex align-items-center px-3 py-2 w-100 text-decoration-none"
            onClick={handleLogout}
            style={{ gap: 12 }}
          >
            <i className="bi bi-box-arrow-right fs-5"></i>
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-grow-1 p-4" style={{ overflow: 'auto' }}>
        <Outlet />
      </div>
    </div>
  );
}
