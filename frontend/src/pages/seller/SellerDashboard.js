import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { analyticsAPI, productAPI, orderAPI } from '../../services/api';
import { toast } from 'react-toastify';

// ─── Seller Dashboard ────────────────────────────────────────────────────────
export function SellerDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsAPI.getSellerDashboard().then(({ data }) => setStats(data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-warning"></div></div>;

  const cards = [
    { label: 'Total Products', value: stats?.total_products || 0, icon: 'bi-box-seam', color: 'primary' },
    { label: 'Active Products', value: stats?.active_products || 0, icon: 'bi-check-circle', color: 'success' },
    { label: 'Total Orders', value: stats?.total_orders || 0, icon: 'bi-receipt', color: 'warning' },
    { label: 'Total Revenue', value: `₹${(stats?.total_revenue || 0).toLocaleString('en-IN')}`, icon: 'bi-currency-rupee', color: 'info' },
  ];

  return (
    <div>
      <h3 className="fw-bold mb-4">Seller Dashboard</h3>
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

      {/* Low Stock Warning */}
      {stats?.low_stock?.length > 0 && (
        <div className="card border-0 shadow-sm mb-4 border-start border-warning border-4">
          <div className="card-body">
            <h6 className="fw-bold mb-3">⚠️ Low Stock Alert</h6>
            <div className="table-responsive">
              <table className="table table-sm mb-0">
                <thead><tr><th>Product</th><th>Stock Left</th><th>Action</th></tr></thead>
                <tbody>
                  {stats.low_stock.map((p) => (
                    <tr key={p.id}>
                      <td className="small">{p.name}</td>
                      <td><span className={`badge ${p.stock === 0 ? 'bg-danger' : 'bg-warning text-dark'}`}>{p.stock}</span></td>
                      <td><Link to={`/seller/products/edit/${p.id}`} className="btn btn-sm btn-outline-primary">Edit</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Recent Orders */}
      {stats?.recent_orders?.length > 0 && (
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <h6 className="fw-bold mb-3">Recent Orders</h6>
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead><tr><th>Order #</th><th>Status</th><th>Date</th></tr></thead>
                <tbody>
                  {stats.recent_orders.map((o, i) => (
                    <tr key={i}>
                      <td className="small text-primary">{o['order__order_number']}</td>
                      <td><span className="badge bg-secondary text-capitalize">{o['order__status']}</span></td>
                      <td className="small text-muted">{new Date(o['order__created_at']).toLocaleDateString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Seller Products ─────────────────────────────────────────────────────────
export function SellerProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    productAPI.getSellerProducts().then(({ data }) => setProducts(data)).finally(() => setLoading(false));
  }, []);

  const handleDelete = async (slug) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await productAPI.deleteProduct(slug);
      setProducts(products.filter((p) => p.slug !== slug));
      toast.success('Product deleted');
    } catch { toast.error('Failed to delete'); }
  };

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-warning"></div></div>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="fw-bold mb-0">My Products ({products.length})</h3>
        <Link to="/seller/products/add" className="btn btn-warning">
          <i className="bi bi-plus me-1"></i>Add Product
        </Link>
      </div>
      {products.length === 0 ? (
        <div className="text-center py-5">
          <div style={{ fontSize: 80 }}>📦</div>
          <h5 className="text-muted mt-3">No products yet</h5>
          <Link to="/seller/products/add" className="btn btn-warning mt-3">Add First Product</Link>
        </div>
      ) : (
        <div className="card border-0 shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover mb-0 align-middle">
              <thead className="table-light">
                <tr>
                  <th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Rating</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <img src={p.primary_image || 'https://via.placeholder.com/40'} alt="" style={{ width: 40, height: 40, objectFit: 'contain', borderRadius: 6 }} />
                        <div>
                          <div className="small fw-semibold" style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div>
                          <div className="text-muted" style={{ fontSize: 11 }}>{p.brand_name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="small">{p.category_name || '—'}</td>
                    <td className="small fw-semibold">₹{parseFloat(p.effective_price).toLocaleString('en-IN')}</td>
                    <td>
                      <span className={`badge ${p.stock === 0 ? 'bg-danger' : p.stock <= 5 ? 'bg-warning text-dark' : 'bg-success'}`}>{p.stock}</span>
                    </td>
                    <td className="small">⭐ {p.average_rating} ({p.review_count})</td>
                    <td>
                      <span className={`badge ${p.is_active ? 'bg-success' : 'bg-secondary'}`}>{p.is_active ? 'Active' : 'Inactive'}</span>
                    </td>
                    <td>
                      <div className="d-flex gap-1">
                        <Link to={`/products/${p.slug}`} className="btn btn-sm btn-outline-secondary" title="View">
                          <i className="bi bi-eye"></i>
                        </Link>
                        <Link to={`/seller/products/edit/${p.slug}`} className="btn btn-sm btn-outline-primary" title="Edit">
                          <i className="bi bi-pencil"></i>
                        </Link>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(p.slug)} title="Delete">
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Add / Edit Product ───────────────────────────────────────────────────────
function ProductForm({ isEdit = false }) {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [form, setForm] = useState({
    name: '', category: '', brand: '', description: '', short_description: '',
    price: '', discount_price: '', stock: '', sku: '', weight: '', is_active: true, is_featured: false,
  });

  useEffect(() => {
    productAPI.getCategories().then(({ data }) => setCategories(data.results || data));
    productAPI.getBrands().then(({ data }) => setBrands(data.results || data));
    if (isEdit && slug) {
      productAPI.getProduct(slug).then(({ data }) => {
        setForm({
          name: data.name || '', category: data.category || '', brand: data.brand || '',
          description: data.description || '', short_description: data.short_description || '',
          price: data.price || '', discount_price: data.discount_price || '',
          stock: data.stock || '', sku: data.sku || '', weight: data.weight || '',
          is_active: data.is_active ?? true, is_featured: data.is_featured ?? false,
        });
      });
    }
  }, [isEdit, slug]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...form };
      if (!payload.discount_price) delete payload.discount_price;
      if (!payload.weight) delete payload.weight;
      if (!payload.brand) delete payload.brand;
      let savedSlug = slug;
      if (isEdit) {
        await productAPI.updateProduct(slug, payload);
        toast.success('Product updated!');
      } else {
        const { data } = await productAPI.createProduct(payload);
        savedSlug = data.slug;
        toast.success('Product created!');
      }
      // Upload images if any
      if (images.length > 0 && savedSlug) {
        const fd = new FormData();
        images.forEach((f) => fd.append('images', f));
        fd.append('is_primary', '1');
        await productAPI.uploadImages(savedSlug, fd);
      }
      navigate('/seller/products');
    } catch (err) {
      const data = err.response?.data;
      if (data) {
        const msg = Object.values(data).flat().join(', ');
        toast.error(msg || 'Failed to save product');
      } else {
        toast.error('Failed to save product');
      }
    }
    setLoading(false);
  };

  const f = (name) => ({
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }),
  });

  return (
    <div>
      <div className="d-flex align-items-center gap-3 mb-4">
        <button onClick={() => navigate('/seller/products')} className="btn btn-outline-secondary btn-sm">← Back</button>
        <h3 className="fw-bold mb-0">{isEdit ? 'Edit Product' : 'Add New Product'}</h3>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body">
                <h6 className="fw-bold mb-3">Basic Information</h6>
                <div className="mb-3">
                  <label className="form-label fw-semibold small">Product Name *</label>
                  <input type="text" className="form-control" {...f('name')} required />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold small">Short Description</label>
                  <input type="text" className="form-control" {...f('short_description')} maxLength={500} placeholder="Brief summary (shown in listings)" />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold small">Description *</label>
                  <textarea className="form-control" rows={6} {...f('description')} required placeholder="Full product description..." />
                </div>
              </div>
            </div>

            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body">
                <h6 className="fw-bold mb-3">Pricing & Inventory</h6>
                <div className="row g-3">
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small">Price (₹) *</label>
                    <input type="number" className="form-control" {...f('price')} min="0" step="0.01" required />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small">Discount Price (₹)</label>
                    <input type="number" className="form-control" {...f('discount_price')} min="0" step="0.01" />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small">Stock *</label>
                    <input type="number" className="form-control" {...f('stock')} min="0" required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">SKU</label>
                    <input type="text" className="form-control" {...f('sku')} placeholder="Auto-generated if empty" />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Weight (kg)</label>
                    <input type="number" className="form-control" {...f('weight')} min="0" step="0.01" />
                  </div>
                </div>
              </div>
            </div>

            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <h6 className="fw-bold mb-3">Product Images</h6>
                <input
                  type="file"
                  className="form-control"
                  accept="image/*"
                  multiple
                  onChange={(e) => setImages(Array.from(e.target.files))}
                />
                <div className="form-text">First image will be set as primary. Max 5 images.</div>
                {images.length > 0 && (
                  <div className="d-flex gap-2 mt-2 flex-wrap">
                    {images.map((f, i) => (
                      <img key={i} src={URL.createObjectURL(f)} alt="" style={{ width: 70, height: 70, objectFit: 'cover', borderRadius: 6 }} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body">
                <h6 className="fw-bold mb-3">Category & Brand</h6>
                <div className="mb-3">
                  <label className="form-label fw-semibold small">Category</label>
                  <select className="form-select" {...f('category')}>
                    <option value="">Select Category</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold small">Brand</label>
                  <select className="form-select" {...f('brand')}>
                    <option value="">Select Brand (optional)</option>
                    {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body">
                <h6 className="fw-bold mb-3">Status</h6>
                <div className="form-check form-switch mb-2">
                  <input type="checkbox" className="form-check-input" id="isActive" {...f('is_active')} checked={form.is_active} />
                  <label className="form-check-label" htmlFor="isActive">Active (visible to customers)</label>
                </div>
                <div className="form-check form-switch">
                  <input type="checkbox" className="form-check-input" id="isFeatured" {...f('is_featured')} checked={form.is_featured} />
                  <label className="form-check-label" htmlFor="isFeatured">Featured (shown on homepage)</label>
                </div>
              </div>
            </div>

            <button type="submit" className="btn btn-warning w-100 fw-bold py-2" disabled={loading}>
              {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Saving...</> : (isEdit ? '💾 Update Product' : '🚀 Publish Product')}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export function AddProductPage() { return <ProductForm isEdit={false} />; }
export function EditProductPage() { return <ProductForm isEdit={true} />; }

// ─── Seller Orders ───────────────────────────────────────────────────────────
export function SellerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderAPI.getOrders().then(({ data }) => setOrders(data.results || data)).finally(() => setLoading(false));
  }, []);

  const handleStatusChange = async (orderId, status) => {
    try {
      const { data } = await orderAPI.updateStatus(orderId, { status });
      setOrders(orders.map((o) => (o.id === orderId ? data : o)));
      toast.success('Status updated!');
    } catch { toast.error('Failed to update status'); }
  };

  const STATUS_OPTIONS = ['confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];
  const STATUS_COLORS = { pending: 'warning', confirmed: 'info', processing: 'primary', shipped: 'secondary', out_for_delivery: 'info', delivered: 'success', cancelled: 'danger' };

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-warning"></div></div>;

  return (
    <div>
      <h3 className="fw-bold mb-4">Orders ({orders.length})</h3>
      {orders.length === 0 ? (
        <div className="text-center py-5 text-muted">
          <div style={{ fontSize: 80 }}>📦</div>
          <h5 className="mt-3">No orders yet</h5>
        </div>
      ) : (
        <div className="card border-0 shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover mb-0 align-middle">
              <thead className="table-light">
                <tr><th>Order #</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th><th>Update</th></tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="small text-primary fw-semibold">{o.order_number}</td>
                    <td className="small">{o.shipping_address_detail?.full_name || '—'}</td>
                    <td className="small">{o.items?.length || 0} items</td>
                    <td className="small fw-bold">₹{parseFloat(o.total_amount).toLocaleString('en-IN')}</td>
                    <td>
                      <span className={`badge bg-${STATUS_COLORS[o.status] || 'secondary'} text-capitalize`}>{o.status.replace('_', ' ')}</span>
                    </td>
                    <td className="small text-muted">{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
                    <td>
                      {o.status !== 'cancelled' && o.status !== 'delivered' && (
                        <select
                          className="form-select form-select-sm"
                          style={{ width: 160 }}
                          value={o.status}
                          onChange={(e) => handleStatusChange(o.id, e.target.value)}
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>{s.replace('_', ' ')}</option>
                          ))}
                        </select>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default SellerDashboard;
