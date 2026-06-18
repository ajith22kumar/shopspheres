import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProfile, setUser } from '../../redux/slices/authSlice';
import { authAPI } from '../../services/api';
import { toast } from 'react-toastify';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [tab, setTab] = useState('profile');
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '' });
  const [pwForm, setPwForm] = useState({ old_password: '', new_password: '' });
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) setForm({ first_name: user.first_name, last_name: user.last_name, email: user.email });
    authAPI.getAddresses().then(({ data }) => setAddresses(data));
  }, [user]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authAPI.updateProfile({ first_name: form.first_name, last_name: form.last_name });
      dispatch(setUser(data));
      toast.success('Profile updated!');
    } catch { toast.error('Update failed'); }
    setLoading(false);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.changePassword(pwForm);
      setPwForm({ old_password: '', new_password: '' });
      toast.success('Password changed!');
    } catch (err) {
      toast.error(err.response?.data?.old_password?.[0] || 'Failed to change password');
    }
    setLoading(false);
  };

  const handleDeleteAddress = async (id) => {
    await authAPI.deleteAddress(id);
    setAddresses(addresses.filter((a) => a.id !== id));
    toast.success('Address deleted');
  };

  return (
    <div className="container py-5">
      <div className="row">
        {/* Sidebar */}
        <div className="col-md-3 mb-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body text-center py-4">
              <div className="rounded-circle bg-warning d-flex align-items-center justify-content-center mx-auto mb-3" style={{ width: 80, height: 80, fontSize: 32 }}>
                {user?.first_name?.charAt(0)?.toUpperCase()}
              </div>
              <h6 className="fw-bold mb-0">{user?.first_name} {user?.last_name}</h6>
              <small className="text-muted">{user?.email}</small>
              <div className="mt-2">
                <span className={`badge ${user?.role === 'admin' ? 'bg-danger' : user?.role === 'seller' ? 'bg-success' : 'bg-primary'}`}>
                  {user?.role}
                </span>
              </div>
            </div>
            <div className="list-group list-group-flush">
              {[
                { key: 'profile', icon: 'bi-person', label: 'Edit Profile' },
                { key: 'password', icon: 'bi-lock', label: 'Change Password' },
                { key: 'addresses', icon: 'bi-geo-alt', label: 'Addresses' },
              ].map((t) => (
                <button
                  key={t.key}
                  className={`list-group-item list-group-item-action border-0 d-flex align-items-center gap-2 ${tab === t.key ? 'active' : ''}`}
                  onClick={() => setTab(t.key)}
                >
                  <i className={`bi ${t.icon}`}></i> {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="col-md-9">
          {tab === 'profile' && (
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <h5 className="fw-bold mb-4">Edit Profile</h5>
                <form onSubmit={handleProfileUpdate}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">First Name</label>
                      <input type="text" className="form-control" value={form.first_name}
                        onChange={(e) => setForm({ ...form, first_name: e.target.value })} required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Last Name</label>
                      <input type="text" className="form-control" value={form.last_name}
                        onChange={(e) => setForm({ ...form, last_name: e.target.value })} required />
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-semibold">Email</label>
                      <input type="email" className="form-control" value={form.email} disabled />
                      <div className="form-text">Email cannot be changed</div>
                    </div>
                  </div>
                  <button type="submit" className="btn btn-warning mt-4 px-4" disabled={loading}>
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {tab === 'password' && (
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <h5 className="fw-bold mb-4">Change Password</h5>
                <form onSubmit={handlePasswordChange} style={{ maxWidth: 400 }}>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Current Password</label>
                    <input type="password" className="form-control" value={pwForm.old_password}
                      onChange={(e) => setPwForm({ ...pwForm, old_password: e.target.value })} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">New Password</label>
                    <input type="password" className="form-control" value={pwForm.new_password}
                      onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })} required />
                  </div>
                  <button type="submit" className="btn btn-warning px-4" disabled={loading}>
                    {loading ? 'Updating...' : 'Update Password'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {tab === 'addresses' && (
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <h5 className="fw-bold mb-4">Saved Addresses</h5>
                {addresses.length === 0 ? (
                  <p className="text-muted">No saved addresses yet.</p>
                ) : (
                  <div className="row g-3">
                    {addresses.map((addr) => (
                      <div key={addr.id} className="col-md-6">
                        <div className="card border h-100">
                          <div className="card-body p-3">
                            <div className="d-flex justify-content-between align-items-start mb-2">
                              <strong>{addr.full_name}</strong>
                              <span className="badge bg-secondary text-capitalize">{addr.address_type}</span>
                            </div>
                            <p className="text-muted small mb-2">
                              {addr.address_line1}<br />
                              {addr.city}, {addr.state} - {addr.postal_code}<br />
                              📞 {addr.phone}
                            </p>
                            {addr.is_default && <span className="badge bg-success small">Default</span>}
                            <div className="mt-2">
                              <button className="btn btn-outline-danger btn-sm" onClick={() => handleDeleteAddress(addr.id)}>
                                <i className="bi bi-trash me-1"></i>Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
