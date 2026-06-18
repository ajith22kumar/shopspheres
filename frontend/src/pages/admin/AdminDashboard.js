import React, { useEffect, useState } from 'react';
import { analyticsAPI, productAPI, orderAPI, authAPI } from '../../services/api';
import { toast } from 'react-toastify';
import api from '../../services/api';

// ─── Admin Dashboard ──────────────────────────────────────────────────────────
export function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsAPI.getAdminDashboard().then(({ data }) => setStats(data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-warning"></div></div>;

  const cards = [
    { label: 'Total Customers', value: stats?.total_users || 0, icon: 'bi-people', color: 'primary' },
    { label: 'Total Sellers', value: stats?.total_sellers || 0, icon: 'bi-shop', color: 'success' },
    { label: 'Total Products', value: stats?.total_products || 0, icon: 'bi-box-seam', color: 'info' },
    { label: 'Total Orders', value: stats?.total_orders || 0, icon: 'bi-receipt', color: 'warning' },
    { label: 'Total Revenue', value: `₹${(stats?.total_revenue || 0).toLocaleString('en-IN')}`, icon: 'bi-currency-rupee', color: 'danger' },
    { label: 'Monthly Revenue', value: `₹${(stats?.monthly_revenue || 0).toLocaleString('en-IN')}`, icon: 'bi-graph-up', color: 'secondary' },
    { label: 'Pending Orders', value: stats?.pending_orders || 0, icon: 'bi-clock-history', color: 'warning' },
    { label: 'New Users (Month)', value: stats?.new_users_this_month || 0, icon: 'bi-person-plus', color: 'success' },
  ];

  return (
    <div>
      <h3 className="fw-bold mb-4">Admin Dashboard</h3>
      <div className="row g-3 mb-4">
        {cards.map((c) => (
          <div key={c.label} className="col-6 col-xl-3">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body d-flex align-items-center gap-3">
                <div className={`bg-${c.color} bg-opacity-10 rounded-3 p-3`}>
                  <i className={`bi ${c.icon} fs-4 text-${c.color}`}></i>
                </div>
                <div>
                  <div className="text-muted small">{c.label}</div>
                  <div className="fw-bold fs-5">{c.value}</div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Monthly Sales Chart (simple bar) */}
      {stats?.monthly_sales?.length > 0 && (
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <h6 className="fw-bold mb-4">Monthly Sales (Last 6 Months)</h6>
            <div className="d-flex align-items-end gap-3" style={{ height: 160 }}>
              {[...stats.monthly_sales].reverse().map((m) => {
                const maxRevenue = Math.max(...stats.monthly_sales.map((s) => s.total));
                const height = maxRevenue > 0 ? Math.max(20, (m.total / maxRevenue) * 140) : 20;
                return (
                  <div key={m.month} className="d-flex flex-column align-items-center flex-grow-1">
                    <div className="small text-muted mb-1">₹{(m.total / 1000).toFixed(0)}k</div>
                    <div
                      className="bg-warning rounded-top w-100"
                      style={{ height, minWidth: 30, transition: 'height 0.5s' }}
                      title={`${m.month}: ₹${m.total.toLocaleString('en-IN')}`}
                    ></div>
                    <div className="small text-muted mt-1" style={{ fontSize: 10 }}>{m.month}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Admin Users ──────────────────────────────────────────────────────────────
export function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/admin/users/', { params: roleFilter ? { role: roleFilter } : {} })
      .then(({ data }) => setUsers(data))
      .finally(() => setLoading(false));
  }, [roleFilter]);

  const handleToggle = async (userId) => {
    try {
      const { data } = await api.patch(`/admin/users/${userId}/toggle/`);
      setUsers(users.map((u) => u.id === userId ? { ...u, is_active: !u.is_active } : u));
      toast.success(data.message);
    } catch { toast.error('Failed to update user'); }
  };

  const filtered = users.filter((u) =>
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.first_name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-warning"></div></div>;

  return (
    <div>
      <h3 className="fw-bold mb-4">User Management ({users.length})</h3>
      <div className="d-flex gap-3 mb-4 flex-wrap">
        <input
          type="text"
          className="form-control"
          style={{ maxWidth: 300 }}
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="form-select" style={{ maxWidth: 160 }} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          <option value="customer">Customers</option>
          <option value="seller">Sellers</option>
          <option value="admin">Admins</option>
        </select>
      </div>
      <div className="card border-0 shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover mb-0 align-middle">
            <thead className="table-light">
              <tr><th>User</th><th>Email</th><th>Role</th><th>Joined</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <div className="rounded-circle bg-warning d-flex align-items-center justify-content-center fw-bold"
                        style={{ width: 36, height: 36, fontSize: 14, flexShrink: 0 }}>
                        {u.first_name?.charAt(0)?.toUpperCase()}
                      </div>
                      <span className="fw-semibold small">{u.first_name} {u.last_name}</span>
                    </div>
                  </td>
                  <td className="small text-muted">{u.email}</td>
                  <td>
                    <span className={`badge ${u.role === 'admin' ? 'bg-danger' : u.role === 'seller' ? 'bg-success' : 'bg-primary'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="small text-muted">{new Date(u.date_joined).toLocaleDateString('en-IN')}</td>
                  <td>
                    <span className={`badge ${u.is_active ? 'bg-success' : 'bg-secondary'}`}>
                      {u.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <button
                      className={`btn btn-sm ${u.is_active ? 'btn-outline-danger' : 'btn-outline-success'}`}
                      onClick={() => handleToggle(u.id)}
                    >
                      {u.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="text-center text-muted py-4">No users found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Admin Products ───────────────────────────────────────────────────────────
export function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    productAPI.getProducts({ page_size: 100 }).then(({ data }) => setProducts(data.results || data)).finally(() => setLoading(false));
  }, []);

  const handleDelete = async (slug) => {
    if (!window.confirm('Permanently delete this product?')) return;
    try {
      await productAPI.deleteProduct(slug);
      setProducts(products.filter((p) => p.slug !== slug));
      toast.success('Product deleted');
    } catch { toast.error('Failed to delete product'); }
  };

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category_name?.toLowerCase().includes(search.toLowerCase()) ||
    p.brand_name?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-warning"></div></div>;

  return (
    <div>
      <h3 className="fw-bold mb-4">All Products ({products.length})</h3>
      <input
        type="text"
        className="form-control mb-4"
        style={{ maxWidth: 400 }}
        placeholder="Search products..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <div className="card border-0 shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover mb-0 align-middle">
            <thead className="table-light">
              <tr><th>Product</th><th>Seller</th><th>Category</th><th>Price</th><th>Stock</th><th>Rating</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <img src={p.primary_image || 'https://via.placeholder.com/40'} alt=""
                        style={{ width: 40, height: 40, objectFit: 'contain', borderRadius: 6, background: '#f8f9fa' }} />
                      <span className="small fw-semibold" style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
                        {p.name}
                      </span>
                    </div>
                  </td>
                  <td className="small text-muted">{p.seller_name}</td>
                  <td className="small">{p.category_name || '—'}</td>
                  <td className="small fw-bold">₹{parseFloat(p.effective_price).toLocaleString('en-IN')}</td>
                  <td>
                    <span className={`badge ${p.stock === 0 ? 'bg-danger' : p.stock <= 5 ? 'bg-warning text-dark' : 'bg-success'}`}>{p.stock}</span>
                  </td>
                  <td className="small">⭐ {p.average_rating}</td>
                  <td>
                    <span className={`badge ${p.is_active ? 'bg-success' : 'bg-secondary'}`}>{p.is_active ? 'Active' : 'Inactive'}</span>
                  </td>
                  <td>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(p.slug)}>
                      <i className="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="text-center text-muted py-4">No products found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Admin Orders ─────────────────────────────────────────────────────────────
export function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    orderAPI.getOrders().then(({ data }) => setOrders(data.results || data)).finally(() => setLoading(false));
  }, []);

  const handleStatusChange = async (orderId, status) => {
    try {
      const { data } = await orderAPI.updateStatus(orderId, { status });
      setOrders(orders.map((o) => (o.id === orderId ? data : o)));
      toast.success('Order status updated');
    } catch { toast.error('Failed to update status'); }
  };

  const STATUS_COLORS = { pending: 'warning', confirmed: 'info', processing: 'primary', shipped: 'secondary', out_for_delivery: 'info', delivered: 'success', cancelled: 'danger', refunded: 'dark' };
  const ALL_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'refunded'];

  const filtered = statusFilter ? orders.filter((o) => o.status === statusFilter) : orders;

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-warning"></div></div>;

  return (
    <div>
      <h3 className="fw-bold mb-4">All Orders ({orders.length})</h3>
      <div className="d-flex gap-2 mb-4 flex-wrap">
        <button className={`btn btn-sm ${!statusFilter ? 'btn-warning' : 'btn-outline-secondary'}`} onClick={() => setStatusFilter('')}>All</button>
        {ALL_STATUSES.map((s) => (
          <button key={s} className={`btn btn-sm ${statusFilter === s ? 'btn-warning' : 'btn-outline-secondary'} text-capitalize`} onClick={() => setStatusFilter(s)}>
            {s.replace('_', ' ')}
          </button>
        ))}
      </div>
      <div className="card border-0 shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover mb-0 align-middle">
            <thead className="table-light">
              <tr><th>Order #</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th><th>Update Status</th></tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id}>
                  <td className="small text-primary fw-bold">{o.order_number}</td>
                  <td className="small">{o.shipping_address_detail?.full_name || '—'}</td>
                  <td className="small">{o.items?.length || 0} items</td>
                  <td className="fw-bold small">₹{parseFloat(o.total_amount).toLocaleString('en-IN')}</td>
                  <td>
                    <span className={`badge bg-${STATUS_COLORS[o.status] || 'secondary'} text-capitalize`}>
                      {o.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="small text-muted">{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
                  <td>
                    {o.status !== 'cancelled' && o.status !== 'delivered' && (
                      <select
                        className="form-select form-select-sm"
                        style={{ width: 170 }}
                        value={o.status}
                        onChange={(e) => handleStatusChange(o.id, e.target.value)}
                      >
                        {ALL_STATUSES.map((s) => (
                          <option key={s} value={s} className="text-capitalize">{s.replace('_', ' ')}</option>
                        ))}
                      </select>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="text-center text-muted py-4">No orders found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Admin Categories ─────────────────────────────────────────────────────────
export function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: '', slug: '', description: '' });

  const load = () => productAPI.getCategories().then(({ data }) => setCategories(data.results || data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editItem) {
        const { data } = await productAPI.updateCategory(editItem.slug, form);
        setCategories(categories.map((c) => c.id === editItem.id ? data : c));
        toast.success('Category updated');
      } else {
        const { data } = await productAPI.createCategory({ ...form, slug: form.name.toLowerCase().replace(/\s+/g, '-') });
        setCategories([...categories, data]);
        toast.success('Category created');
      }
      setForm({ name: '', slug: '', description: '' });
      setEditItem(null);
      setShowForm(false);
    } catch (err) {
      toast.error(err.response?.data?.name?.[0] || 'Failed to save category');
    }
  };

  const handleEdit = (cat) => {
    setEditItem(cat);
    setForm({ name: cat.name, slug: cat.slug, description: cat.description || '' });
    setShowForm(true);
  };

  const handleDelete = async (slug) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await productAPI.deleteCategory(slug);
      setCategories(categories.filter((c) => c.slug !== slug));
      toast.success('Category deleted');
    } catch { toast.error('Cannot delete category with products'); }
  };

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-warning"></div></div>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="fw-bold mb-0">Categories ({categories.length})</h3>
        <button className="btn btn-warning" onClick={() => { setShowForm(!showForm); setEditItem(null); setForm({ name: '', slug: '', description: '' }); }}>
          <i className="bi bi-plus me-1"></i>Add Category
        </button>
      </div>

      {showForm && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body">
            <h6 className="fw-bold mb-3">{editItem ? 'Edit Category' : 'New Category'}</h6>
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-4">
                  <input type="text" className="form-control" placeholder="Category Name *"
                    value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="col-md-6">
                  <input type="text" className="form-control" placeholder="Description"
                    value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                <div className="col-md-2 d-flex gap-2">
                  <button type="submit" className="btn btn-warning flex-fill">
                    {editItem ? 'Update' : 'Create'}
                  </button>
                  <button type="button" className="btn btn-outline-secondary" onClick={() => { setShowForm(false); setEditItem(null); }}>✕</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card border-0 shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover mb-0 align-middle">
            <thead className="table-light">
              <tr><th>Name</th><th>Slug</th><th>Products</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id}>
                  <td className="fw-semibold">{c.name}</td>
                  <td className="text-muted small">{c.slug}</td>
                  <td><span className="badge bg-primary">{c.product_count}</span></td>
                  <td><span className={`badge ${c.is_active ? 'bg-success' : 'bg-secondary'}`}>{c.is_active ? 'Active' : 'Inactive'}</span></td>
                  <td>
                    <div className="d-flex gap-1">
                      <button className="btn btn-sm btn-outline-primary" onClick={() => handleEdit(c)}><i className="bi bi-pencil"></i></button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(c.slug)}><i className="bi bi-trash"></i></button>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr><td colSpan={5} className="text-center text-muted py-4">No categories yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Admin Brands ─────────────────────────────────────────────────────────────
export function AdminBrands() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', website: '' });

  const load = () => productAPI.getBrands().then(({ data }) => setBrands(data.results || data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editItem) {
        const { data } = await productAPI.updateBrand(editItem.slug, form);
        setBrands(brands.map((b) => b.id === editItem.id ? data : b));
        toast.success('Brand updated');
      } else {
        const payload = { ...form, slug: form.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') };
        const { data } = await productAPI.createBrand(payload);
        setBrands([...brands, data]);
        toast.success('Brand created');
      }
      setForm({ name: '', description: '', website: '' });
      setEditItem(null);
      setShowForm(false);
    } catch (err) {
      toast.error(err.response?.data?.name?.[0] || 'Failed to save brand');
    }
  };

  const handleEdit = (brand) => {
    setEditItem(brand);
    setForm({ name: brand.name, description: brand.description || '', website: brand.website || '' });
    setShowForm(true);
  };

  const handleDelete = async (slug) => {
    if (!window.confirm('Delete this brand?')) return;
    try {
      await productAPI.deleteBrand(slug);
      setBrands(brands.filter((b) => b.slug !== slug));
      toast.success('Brand deleted');
    } catch { toast.error('Cannot delete brand with products'); }
  };

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-warning"></div></div>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="fw-bold mb-0">Brands ({brands.length})</h3>
        <button className="btn btn-warning" onClick={() => { setShowForm(!showForm); setEditItem(null); setForm({ name: '', description: '', website: '' }); }}>
          <i className="bi bi-plus me-1"></i>Add Brand
        </button>
      </div>

      {showForm && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body">
            <h6 className="fw-bold mb-3">{editItem ? 'Edit Brand' : 'New Brand'}</h6>
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-3">
                  <input type="text" className="form-control" placeholder="Brand Name *"
                    value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="col-md-4">
                  <input type="text" className="form-control" placeholder="Description"
                    value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                <div className="col-md-3">
                  <input type="url" className="form-control" placeholder="Website URL"
                    value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
                </div>
                <div className="col-md-2 d-flex gap-2">
                  <button type="submit" className="btn btn-warning flex-fill">{editItem ? 'Update' : 'Create'}</button>
                  <button type="button" className="btn btn-outline-secondary" onClick={() => { setShowForm(false); setEditItem(null); }}>✕</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3">
        {brands.map((b) => (
          <div key={b.id} className="col">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body d-flex align-items-center gap-3">
                <div className="rounded-3 bg-light d-flex align-items-center justify-content-center fw-bold text-warning"
                  style={{ width: 48, height: 48, fontSize: 20, flexShrink: 0 }}>
                  {b.name.charAt(0)}
                </div>
                <div className="flex-grow-1 min-width-0">
                  <div className="fw-bold">{b.name}</div>
                  {b.description && <div className="text-muted small text-truncate">{b.description}</div>}
                  <span className="badge bg-primary mt-1">{b.product_count} products</span>
                </div>
                <div className="d-flex flex-column gap-1">
                  <button className="btn btn-sm btn-outline-primary" onClick={() => handleEdit(b)}><i className="bi bi-pencil"></i></button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(b.slug)}><i className="bi bi-trash"></i></button>
                </div>
              </div>
            </div>
          </div>
        ))}
        {brands.length === 0 && (
          <div className="col-12 text-center text-muted py-5">No brands yet</div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
