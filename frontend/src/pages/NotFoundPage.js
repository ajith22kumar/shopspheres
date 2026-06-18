import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center" style={{ background: '#f8f9fa' }}>
      <div className="text-center px-4">
        <div style={{ fontSize: 100 }}>🛒</div>
        <h1 className="display-1 fw-bold text-warning">404</h1>
        <h2 className="fw-bold mb-3">Page Not Found</h2>
        <p className="text-muted mb-4 fs-5">
          Oops! The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="d-flex gap-3 justify-content-center flex-wrap">
          <button onClick={() => navigate(-1)} className="btn btn-outline-secondary px-4">
            <i className="bi bi-arrow-left me-2"></i>Go Back
          </button>
          <Link to="/" className="btn btn-warning px-4 fw-bold">
            <i className="bi bi-house me-2"></i>Go Home
          </Link>
          <Link to="/products" className="btn btn-outline-warning px-4">
            <i className="bi bi-grid me-2"></i>Browse Products
          </Link>
        </div>
      </div>
    </div>
  );
}
