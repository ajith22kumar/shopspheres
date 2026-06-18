import React, { useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrders, cancelOrder } from '../../redux/slices/orderSlice';
import { orderAPI } from '../../services/api';
import { toast } from 'react-toastify';

const STATUS_COLORS = {
  pending: 'warning', confirmed: 'info', processing: 'primary',
  shipped: 'secondary', out_for_delivery: 'info', delivered: 'success',
  cancelled: 'danger', refunded: 'dark'
};

export function OrderHistoryPage() {
  const dispatch = useDispatch();
  const { list, loading } = useSelector((s) => s.orders);

  useEffect(() => { dispatch(fetchOrders()); }, [dispatch]);

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-warning"></div></div>;

  return (
    <div className="container py-5">
      <h2 className="fw-bold mb-4">📦 My Orders</h2>
      {list.length === 0 ? (
        <div className="text-center py-5">
          <div style={{ fontSize: 80 }}>📦</div>
          <h4 className="text-muted mt-3">No orders yet</h4>
          <Link to="/products" className="btn btn-warning mt-3">Start Shopping</Link>
        </div>
      ) : (
        list.map((order) => (
          <div key={order.id} className="card border-0 shadow-sm mb-3">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                <div>
                  <strong className="text-primary">{order.order_number}</strong>
                  <div className="text-muted small">{new Date(order.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                </div>
                <span className={`badge bg-${STATUS_COLORS[order.status] || 'secondary'} text-capitalize`} style={{ fontSize: 13 }}>
                  {order.status.replace('_', ' ')}
                </span>
              </div>
              <div className="d-flex gap-3 overflow-auto pb-2 mb-3">
                {order.items?.slice(0, 4).map((item) => (
                  <div key={item.id} className="flex-shrink-0 text-center" style={{ width: 70 }}>
                    <div className="bg-light rounded p-1 mb-1" style={{ height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <span className="text-muted small">{item.product_name?.charAt(0)}</span>
                    </div>
                    <div className="small text-truncate" style={{ maxWidth: 70, fontSize: 10 }}>{item.product_name}</div>
                    <div className="small text-muted" style={{ fontSize: 10 }}>×{item.quantity}</div>
                  </div>
                ))}
                {order.items?.length > 4 && (
                  <div className="flex-shrink-0 d-flex align-items-center text-muted small">+{order.items.length - 4} more</div>
                )}
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <strong>Total: ₹{parseFloat(order.total_amount).toLocaleString('en-IN')}</strong>
                <Link to={`/orders/${order.id}`} className="btn btn-outline-primary btn-sm">View Details</Link>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export function OrderDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [order, setOrder] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  useEffect(() => {
    orderAPI.getOrder(id).then(({ data }) => setOrder(data)).finally(() => setLoading(false));
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Cancel this order?')) return;
    try {
      const result = await dispatch(cancelOrder(id)).unwrap();
      setOrder(result.order);
      toast.success('Order cancelled');
    } catch (err) {
      toast.error(err?.error || 'Cannot cancel order');
    }
  };

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-warning"></div></div>;
  if (!order) return <div className="container py-5 text-center"><h4>Order not found</h4></div>;

  const addr = order.shipping_address_detail;

  return (
    <div className="container py-5">
      <div className="d-flex align-items-center gap-3 mb-4">
        <button onClick={() => navigate('/orders')} className="btn btn-outline-secondary btn-sm">← Back</button>
        <h2 className="fw-bold mb-0">Order #{order.order_number}</h2>
        <span className={`badge bg-${STATUS_COLORS[order.status] || 'secondary'} text-capitalize`}>{order.status.replace('_', ' ')}</span>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          {/* Items */}
          <div className="card border-0 shadow-sm mb-3">
            <div className="card-body">
              <h6 className="fw-bold mb-3">Order Items</h6>
              {order.items?.map((item) => (
                <div key={item.id} className="d-flex gap-3 align-items-center mb-3 pb-3 border-bottom last:border-0">
                  <div className="bg-light rounded p-2 d-flex align-items-center justify-content-center" style={{ width: 70, height: 70 }}>
                    <span className="text-muted">{item.product_name?.charAt(0)}</span>
                  </div>
                  <div className="flex-grow-1">
                    <div className="fw-semibold small">{item.product_name}</div>
                    <div className="text-muted small">Qty: {item.quantity} × ₹{parseFloat(item.unit_price).toLocaleString('en-IN')}</div>
                  </div>
                  <strong>₹{parseFloat(item.total_price).toLocaleString('en-IN')}</strong>
                </div>
              ))}
            </div>
          </div>

          {/* Tracking */}
          {order.tracking_number && (
            <div className="card border-0 shadow-sm mb-3">
              <div className="card-body">
                <h6 className="fw-bold mb-2">Tracking</h6>
                <p className="mb-0"><strong>Tracking ID:</strong> {order.tracking_number}</p>
              </div>
            </div>
          )}

          {/* Order timeline */}
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h6 className="fw-bold mb-3">Order Timeline</h6>
              <div className="d-flex flex-column gap-2">
                {['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'].map((s, i) => {
                  const statuses = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];
                  const currentIdx = statuses.indexOf(order.status);
                  const isDone = i <= currentIdx && order.status !== 'cancelled';
                  return (
                    <div key={s} className={`d-flex align-items-center gap-3 ${isDone ? 'text-success' : 'text-muted'}`}>
                      <div className={`rounded-circle d-flex align-items-center justify-content-center ${isDone ? 'bg-success text-white' : 'bg-light'}`}
                        style={{ width: 28, height: 28, fontSize: 12, flexShrink: 0 }}>
                        {isDone ? '✓' : i + 1}
                      </div>
                      <span className="text-capitalize small fw-semibold">{s.replace('_', ' ')}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          {/* Summary */}
          <div className="card border-0 shadow-sm mb-3">
            <div className="card-body">
              <h6 className="fw-bold mb-3">Order Summary</h6>
              <div className="d-flex justify-content-between small mb-2"><span>Subtotal</span><span>₹{parseFloat(order.subtotal).toLocaleString('en-IN')}</span></div>
              <div className="d-flex justify-content-between small mb-2"><span>Shipping</span><span>{parseFloat(order.shipping_cost) === 0 ? 'FREE' : `₹${order.shipping_cost}`}</span></div>
              {parseFloat(order.discount_amount) > 0 && (
                <div className="d-flex justify-content-between small mb-2 text-success"><span>Discount</span><span>-₹{parseFloat(order.discount_amount).toLocaleString('en-IN')}</span></div>
              )}
              <hr />
              <div className="d-flex justify-content-between fw-bold"><span>Total</span><span>₹{parseFloat(order.total_amount).toLocaleString('en-IN')}</span></div>
              <div className="mt-2 text-muted small">Placed on {new Date(order.created_at).toLocaleDateString('en-IN')}</div>
            </div>
          </div>

          {/* Address */}
          {addr && (
            <div className="card border-0 shadow-sm mb-3">
              <div className="card-body">
                <h6 className="fw-bold mb-2">Delivery Address</h6>
                <p className="text-muted small mb-0">
                  <strong>{addr.full_name}</strong><br />
                  {addr.address}<br />
                  {addr.country}<br />
                  📞 {addr.phone}
                </p>
              </div>
            </div>
          )}

          {/* Actions */}
          {['pending', 'confirmed'].includes(order.status) && (
            <button className="btn btn-outline-danger w-100" onClick={handleCancel}>
              <i className="bi bi-x-circle me-2"></i>Cancel Order
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default OrderHistoryPage;
