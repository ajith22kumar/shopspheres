import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, clearError } from '../../redux/slices/authSlice';
import { toast } from 'react-toastify';

export function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error, isAuthenticated } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const from = location.state?.from?.pathname || '/';

  useEffect(() => {
    if (isAuthenticated) navigate(from, { replace: true });
    return () => dispatch(clearError());
  }, [isAuthenticated, navigate, from, dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await dispatch(loginUser(form));
    if (!res.error) {
      toast.success('Welcome back!');
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center" style={{ background: 'linear-gradient(135deg,#232f3e 0%,#37475a 100%)' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-5 col-lg-4">
            <div className="text-center mb-4">
              <Link to="/" className="text-warning text-decoration-none fs-3 fw-bold">🛒 ShopSphere</Link>
            </div>
            <div className="card border-0 shadow-lg">
              <div className="card-body p-4">
                <h4 className="fw-bold mb-1">Sign In</h4>
                <p className="text-muted small mb-4">Welcome back to ShopSphere</p>
                {error && (
                  <div className="alert alert-danger py-2 small">
                    {typeof error === 'string' ? error : 'Invalid credentials'}
                  </div>
                )}
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Email</label>
                    <input type="email" className="form-control" placeholder="you@example.com"
                      value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Password</label>
                    <div className="input-group">
                      <input type={show ? 'text' : 'password'} className="form-control" placeholder="Password"
                        value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
                      <button type="button" className="btn btn-outline-secondary" onClick={() => setShow(!show)}>
                        <i className={`bi ${show ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                      </button>
                    </div>
                  </div>
                  <div className="d-flex justify-content-end mb-3">
                    <Link to="/forgot-password" className="small text-warning">Forgot password?</Link>
                  </div>
                  <button type="submit" className="btn btn-warning w-100 fw-bold" disabled={loading}>
                    {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Signing in...</> : 'Sign In'}
                  </button>
                </form>
                <div className="text-center mt-3">
                  <span className="small text-muted">New to ShopSphere? </span>
                  <Link to="/register" className="small text-warning fw-semibold">Create account</Link>
                </div>
                <hr className="my-3" />
                <div className="small text-muted text-center">
                  <div className="mb-1 fw-semibold">Demo Accounts:</div>
                  <div>Admin: admin@shopsphere.com / Admin@123</div>
                  <div>Seller: seller@shopsphere.com / Seller@123</div>
                  <div>Customer: customer@shopsphere.com / Customer@123</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', password: '', password2: '', role: 'customer' });
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isAuthenticated) navigate('/');
    return () => dispatch(clearError());
  }, [isAuthenticated, navigate, dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.password2) { toast.error('Passwords do not match'); return; }
    const res = await dispatch(require('../../redux/slices/authSlice').registerUser(form));
    if (!res.error) {
      toast.success('Account created!');
      navigate('/');
    }
  };

  const getFieldError = (field) => {
    if (error && typeof error === 'object') return error[field]?.[0];
    return null;
  };

  return (
    <div className="min-vh-100 d-flex align-items-center py-5" style={{ background: 'linear-gradient(135deg,#232f3e 0%,#37475a 100%)' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">
            <div className="text-center mb-4">
              <Link to="/" className="text-warning text-decoration-none fs-3 fw-bold">🛒 ShopSphere</Link>
            </div>
            <div className="card border-0 shadow-lg">
              <div className="card-body p-4">
                <h4 className="fw-bold mb-1">Create Account</h4>
                <p className="text-muted small mb-4">Join millions of shoppers on ShopSphere</p>
                <form onSubmit={handleSubmit}>
                  <div className="row g-3 mb-3">
                    <div className="col-6">
                      <label className="form-label fw-semibold small">First Name</label>
                      <input type="text" className={`form-control ${getFieldError('first_name') ? 'is-invalid' : ''}`}
                        value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} required />
                      {getFieldError('first_name') && <div className="invalid-feedback">{getFieldError('first_name')}</div>}
                    </div>
                    <div className="col-6">
                      <label className="form-label fw-semibold small">Last Name</label>
                      <input type="text" className="form-control"
                        value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} required />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Email</label>
                    <input type="email" className={`form-control ${getFieldError('email') ? 'is-invalid' : ''}`}
                      value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                    {getFieldError('email') && <div className="invalid-feedback">{getFieldError('email')}</div>}
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Account Type</label>
                    <div className="d-flex gap-3">
                      {[{ value: 'customer', label: '🛍️ Customer' }, { value: 'seller', label: '🏪 Seller' }].map((r) => (
                        <div key={r.value} className={`flex-fill card text-center py-2 border-2 ${form.role === r.value ? 'border-warning' : 'border-light'}`}
                          style={{ cursor: 'pointer' }} onClick={() => setForm({ ...form, role: r.value })}>
                          <span className="small fw-semibold">{r.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Password</label>
                    <div className="input-group">
                      <input type={show ? 'text' : 'password'} className={`form-control ${getFieldError('password') ? 'is-invalid' : ''}`}
                        value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
                      <button type="button" className="btn btn-outline-secondary" onClick={() => setShow(!show)}>
                        <i className={`bi ${show ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                      </button>
                    </div>
                    {getFieldError('password') && <div className="text-danger small mt-1">{getFieldError('password')}</div>}
                  </div>
                  <div className="mb-4">
                    <label className="form-label fw-semibold small">Confirm Password</label>
                    <input type="password" className="form-control"
                      value={form.password2} onChange={(e) => setForm({ ...form, password2: e.target.value })} required />
                  </div>
                  <button type="submit" className="btn btn-warning w-100 fw-bold" disabled={loading}>
                    {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Creating account...</> : 'Create Account'}
                  </button>
                </form>
                <div className="text-center mt-3">
                  <span className="small text-muted">Already have an account? </span>
                  <Link to="/login" className="small text-warning fw-semibold">Sign in</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const { authAPI } = require('../../services/api');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.forgotPassword({ email });
      setSent(true);
    } catch { setSent(true); } // Always show success to prevent email enumeration
    setLoading(false);
  };

  return (
    <div className="min-vh-100 d-flex align-items-center" style={{ background: 'linear-gradient(135deg,#232f3e 0%,#37475a 100%)' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-5 col-lg-4">
            <div className="text-center mb-4">
              <Link to="/" className="text-warning text-decoration-none fs-3 fw-bold">🛒 ShopSphere</Link>
            </div>
            <div className="card border-0 shadow-lg">
              <div className="card-body p-4">
                {sent ? (
                  <div className="text-center py-3">
                    <div style={{ fontSize: 60 }}>📧</div>
                    <h5 className="fw-bold mt-3">Check your email</h5>
                    <p className="text-muted small">If an account exists for {email}, we've sent a password reset link.</p>
                    <Link to="/login" className="btn btn-warning mt-2">Back to Login</Link>
                  </div>
                ) : (
                  <>
                    <h4 className="fw-bold mb-1">Forgot Password</h4>
                    <p className="text-muted small mb-4">Enter your email to receive a reset link</p>
                    <form onSubmit={handleSubmit}>
                      <div className="mb-3">
                        <label className="form-label fw-semibold small">Email Address</label>
                        <input type="email" className="form-control" value={email}
                          onChange={(e) => setEmail(e.target.value)} required />
                      </div>
                      <button type="submit" className="btn btn-warning w-100 fw-bold" disabled={loading}>
                        {loading ? 'Sending...' : 'Send Reset Link'}
                      </button>
                    </form>
                    <div className="text-center mt-3">
                      <Link to="/login" className="small text-warning">← Back to Login</Link>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ResetPasswordPage() {
  const { token } = require('react-router-dom').useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ password: '', password2: '' });
  const [loading, setLoading] = useState(false);
  const { authAPI } = require('../../services/api');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.password2) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    try {
      await authAPI.resetPassword({ token, password: form.password });
      toast.success('Password reset successfully!');
      navigate('/login');
    } catch { toast.error('Invalid or expired reset link'); }
    setLoading(false);
  };

  return (
    <div className="min-vh-100 d-flex align-items-center" style={{ background: 'linear-gradient(135deg,#232f3e 0%,#37475a 100%)' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-5 col-lg-4">
            <div className="text-center mb-4">
              <Link to="/" className="text-warning text-decoration-none fs-3 fw-bold">🛒 ShopSphere</Link>
            </div>
            <div className="card border-0 shadow-lg">
              <div className="card-body p-4">
                <h4 className="fw-bold mb-1">Reset Password</h4>
                <p className="text-muted small mb-4">Enter your new password</p>
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">New Password</label>
                    <input type="password" className="form-control" value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={8} />
                  </div>
                  <div className="mb-4">
                    <label className="form-label fw-semibold small">Confirm Password</label>
                    <input type="password" className="form-control" value={form.password2}
                      onChange={(e) => setForm({ ...form, password2: e.target.value })} required />
                  </div>
                  <button type="submit" className="btn btn-warning w-100 fw-bold" disabled={loading}>
                    {loading ? 'Resetting...' : 'Reset Password'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
