import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={{ background: '#232f3e' }} className="text-white mt-auto">
      {/* Back to top */}
      <div
        className="text-center py-2 text-white-50 small"
        style={{ background: '#37475a', cursor: 'pointer' }}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        Back to top
      </div>

      <div className="container-fluid px-5 py-5">
        <div className="row g-4">
          <div className="col-md-3">
            <h6 className="text-white fw-bold mb-3">Get to Know Us</h6>
            <ul className="list-unstyled">
              {['About ShopSphere', 'Careers', 'Press Releases', 'ShopSphere Science'].map((t) => (
                <li key={t}><Link to="/" className="text-white-50 text-decoration-none small">{t}</Link></li>
              ))}
            </ul>
          </div>
          <div className="col-md-3">
            <h6 className="text-white fw-bold mb-3">Make Money with Us</h6>
            <ul className="list-unstyled">
              {['Sell on ShopSphere', 'Become an Affiliate', 'Advertise Your Products', 'ShopSphere Pay'].map((t) => (
                <li key={t}><Link to="/" className="text-white-50 text-decoration-none small">{t}</Link></li>
              ))}
            </ul>
          </div>
          <div className="col-md-3">
            <h6 className="text-white fw-bold mb-3">Let Us Help You</h6>
            <ul className="list-unstyled">
              {['Your Account', 'Returns & Refunds', 'Help Center', 'Track Your Order'].map((t) => (
                <li key={t}><Link to="/" className="text-white-50 text-decoration-none small">{t}</Link></li>
              ))}
            </ul>
          </div>
          <div className="col-md-3">
            <h6 className="text-white fw-bold mb-3">Stay Connected</h6>
            <div className="d-flex gap-3 mb-3">
              {['facebook', 'twitter', 'instagram', 'youtube'].map((s) => (
                <a key={s} href="/" className="text-white-50 fs-5">
                  <i className={`bi bi-${s}`}></i>
                </a>
              ))}
            </div>
            <p className="small text-white-50">Download our app</p>
            <div className="d-flex gap-2">
              <a href="/" className="btn btn-outline-secondary btn-sm small">
                <i className="bi bi-apple me-1"></i>App Store
              </a>
              <a href="/" className="btn btn-outline-secondary btn-sm small">
                <i className="bi bi-google-play me-1"></i>Play Store
              </a>
            </div>
          </div>
        </div>
      </div>

      <div style={{ background: '#131921' }} className="py-3 text-center">
        <Link to="/" className="text-warning text-decoration-none fw-bold me-3">🛒 ShopSphere</Link>
        <span className="text-white-50 small">© 2024 ShopSphere. All rights reserved. Made with ❤️ in India</span>
      </div>
    </footer>
  );
}
