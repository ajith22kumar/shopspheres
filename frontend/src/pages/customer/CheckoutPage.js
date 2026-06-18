import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCart } from '../../redux/slices/cartSlice';
import { createOrder } from '../../redux/slices/orderSlice';
import { authAPI, paymentAPI } from '../../services/api';
import { toast } from 'react-toastify';

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, subtotal } = useSelector((s) => s.cart);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddr, setSelectedAddr] = useState(null);
  const [payMethod, setPayMethod] = useState('cod');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [newAddr, setNewAddr] = useState({
    full_name: '', phone: '', address_line1: '',
    address_line2: '', city: '', state: '',
    postal_code: '', country: 'India', address_type: 'home'
  });

  const shipping = parseFloat(subtotal) >= 500 ? 0 : 49;
  const total = parseFloat(subtotal) + shipping;

  useEffect(() => {
    dispatch(fetchCart());
    authAPI.getAddresses().then(({ data }) => {
      const list = Array.isArray(data) ? data : (data.results || []);
      setAddresses(list);
      const def = list.find((a) => a.is_default) || list[0];
      if (def) setSelectedAddr(def.id);
    }).catch(() => setAddresses([]));
  }, [dispatch]);

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await authAPI.createAddress(newAddr);
      setAddresses((prev) => [...prev, data]);
      setSelectedAddr(data.id);
      setShowAddrForm(false);
      toast.success('Address saved!');
    } catch {
      toast.error('Failed to save address');
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddr) { toast.error('Select a delivery address'); return; }
    setLoading(true);
    try {
      const orderData = await dispatch(createOrder({ address_id: selectedAddr })).unwrap();
      if (payMethod === 'cod') {
        await paymentAPI.createPayment({ order_id: orderData.id, method: 'cod' });
        toast.success('Order placed successfully!');
        navigate(`/orders/${orderData.id}`);
      } else {
        const { data: payData } = await paymentAPI.createPayment({
          order_id: orderData.id, method: 'razorpay'
        });
        const options = {
          key: payData.razorpay_key_id,
          amount: payData.amount,
          currency: 'INR',
          name: 'ShopSphere',
          description: `Order #${payData.order_number}`,
          order_id: payData.razorpay_order_id,
          handler: async (response) => {
            try {
              await paymentAPI.verifyPayment(response);
              toast.success('Payment successful!');
              navigate(`/orders/${orderData.id}`);
            } catch {
              toast.error('Payment verification failed');
            }
          },
          prefill: { name: '', email: '', contact: '' },
          theme: { color: '#FFC107' },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
      }
    } catch (err) {
      toast.error(err?.detail || 'Failed to place order');
    }
    setLoading(false);
  };

  if (items.length === 0) {
    return (
      <div className="container py-5 text-center">
        <h4>Your cart is empty</h4>
        <button onClick={() => navigate('/products')} className="btn btn-warning mt-3">
          Shop Now
        </button>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <h2 className="fw-bold mb-4">Checkout</h2>

      {/* Steps indicator */}
      <div className="d-flex gap-2 mb-4 align-items-center">
        {['Delivery Address', 'Payment', 'Review'].map((s, i) => (
          <React.Fragment key={s}>
            <div
              className={`badge px-3 py-2 ${step === i + 1 ? 'bg-warning text-dark' : step > i + 1 ? 'bg-success' : 'bg-secondary'}`}
              style={{ cursor: 'pointer' }}
              onClick={() => step > i + 1 && setStep(i + 1)}
            >
              {step > i + 1 ? '✓ ' : `${i + 1}. `}{s}
            </div>
            {i < 2 && <div className="flex-grow-1 border-top"></div>}
          </React.Fragment>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-lg-8">

          {/* Step 1: Address */}
          {step === 1 && (
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <h5 className="fw-bold mb-3">Delivery Address</h5>
                {addresses.length === 0 && !showAddrForm && (
                  <p className="text-muted">No saved addresses. Add one below.</p>
                )}
                <div className="row g-3 mb-3">
                  {addresses.map((addr) => (
                    <div key={addr.id} className="col-md-6">
                      <div
                        className={`card border-2 h-100 ${selectedAddr === addr.id ? 'border-warning' : 'border-light'}`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => setSelectedAddr(addr.id)}
                      >
                        <div className="card-body p-3">
                          <div className="d-flex justify-content-between">
                            <strong>{addr.full_name}</strong>
                            <span className="badge bg-secondary">{addr.address_type}</span>
                          </div>
                          <p className="text-muted small mb-1 mt-1">
                            {addr.address_line1}
                            {addr.address_line2 ? `, ${addr.address_line2}` : ''}<br />
                            {addr.city}, {addr.state} - {addr.postal_code}<br />
                            📞 {addr.phone}
                          </p>
                          {selectedAddr === addr.id && (
                            <span className="text-warning small fw-bold">✓ Selected</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  className="btn btn-outline-secondary btn-sm mb-3"
                  onClick={() => setShowAddrForm(!showAddrForm)}
                >
                  <i className="bi bi-plus me-1"></i>Add New Address
                </button>

                {showAddrForm && (
                  <form onSubmit={handleSaveAddress} className="border rounded p-3 mb-3">
                    <div className="row g-2">
                      {[
                        { name: 'full_name', label: 'Full Name', col: 6 },
                        { name: 'phone', label: 'Phone', col: 6 },
                        { name: 'address_line1', label: 'Address Line 1', col: 12 },
                        { name: 'address_line2', label: 'Address Line 2 (optional)', col: 12 },
                        { name: 'city', label: 'City', col: 4 },
                        { name: 'state', label: 'State', col: 4 },
                        { name: 'postal_code', label: 'Postal Code', col: 4 },
                      ].map((f) => (
                        <div key={f.name} className={`col-${f.col}`}>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder={f.label}
                            value={newAddr[f.name]}
                            onChange={(e) => setNewAddr({ ...newAddr, [f.name]: e.target.value })}
                            required={f.name !== 'address_line2'}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="d-flex gap-2 mt-2">
                      <button type="submit" className="btn btn-warning btn-sm">Save Address</button>
                      <button type="button" className="btn btn-outline-secondary btn-sm"
                        onClick={() => setShowAddrForm(false)}>Cancel</button>
                    </div>
                  </form>
                )}

                <button
                  className="btn btn-warning"
                  disabled={!selectedAddr}
                  onClick={() => setStep(2)}
                >
                  Continue to Payment
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Payment */}
          {step === 2 && (
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <h5 className="fw-bold mb-3">Payment Method</h5>
                {[
                  { value: 'cod', label: 'Cash on Delivery', icon: '💵' },
                  { value: 'razorpay', label: 'Razorpay (UPI, Cards, NetBanking)', icon: '💳' },
                ].map((m) => (
                  <div
                    key={m.value}
                    className={`card mb-2 border-2 ${payMethod === m.value ? 'border-warning' : 'border-light'}`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setPayMethod(m.value)}
                  >
                    <div className="card-body p-3 d-flex align-items-center gap-3">
                      <input type="radio" checked={payMethod === m.value} readOnly />
                      <span style={{ fontSize: 24 }}>{m.icon}</span>
                      <span className="fw-semibold">{m.label}</span>
                    </div>
                  </div>
                ))}
                <div className="d-flex gap-2 mt-3">
                  <button className="btn btn-outline-secondary" onClick={() => setStep(1)}>← Back</button>
                  <button className="btn btn-warning" onClick={() => setStep(3)}>Review Order →</button>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <h5 className="fw-bold mb-3">Review Order</h5>
                <div className="mb-3 p-3 bg-light rounded">
                  <strong>Delivering to:</strong>
                  {(() => {
                    const addr = addresses.find((a) => a.id === selectedAddr);
                    if (!addr) return null;
                    return (
                      <p className="mb-0 mt-1 small">
                        {addr.full_name}, {addr.address_line1}, {addr.city} - {addr.postal_code}
                      </p>
                    );
                  })()}
                </div>
                <div className="mb-3 p-3 bg-light rounded">
                  <strong>Payment:</strong> {payMethod === 'razorpay' ? '💳 Razorpay' : '💵 Cash on Delivery'}
                </div>
                {items.map((item) => (
                  <div key={item.id} className="d-flex gap-3 mb-2 align-items-center">
                    <img
                      src={item.product?.primary_image || 'https://via.placeholder.com/50'}
                      alt=""
                      style={{ width: 50, height: 50, objectFit: 'contain' }}
                    />
                    <div className="flex-grow-1">
                      <div className="small fw-semibold">{item.product?.name}</div>
                      <div className="text-muted small">Qty: {item.quantity}</div>
                    </div>
                    <strong>₹{parseFloat(item.total_price).toLocaleString('en-IN')}</strong>
                  </div>
                ))}
                <div className="d-flex gap-2 mt-3">
                  <button className="btn btn-outline-secondary" onClick={() => setStep(2)}>← Back</button>
                  <button
                    className="btn btn-danger fw-bold px-4"
                    onClick={handlePlaceOrder}
                    disabled={loading}
                  >
                    {loading && <span className="spinner-border spinner-border-sm me-2"></span>}
                    Place Order — ₹{total.toLocaleString('en-IN')}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Order summary */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h6 className="fw-bold mb-3">Price Details</h6>
              <div className="d-flex justify-content-between mb-2 small">
                <span>Items ({items.length})</span>
                <span>₹{parseFloat(subtotal).toLocaleString('en-IN')}</span>
              </div>
              <div className="d-flex justify-content-between mb-2 small">
                <span>Delivery</span>
                <span className={shipping === 0 ? 'text-success' : ''}>
                  {shipping === 0 ? 'FREE' : `₹${shipping}`}
                </span>
              </div>
              <hr />
              <div className="d-flex justify-content-between fw-bold">
                <span>Total Amount</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
              {shipping === 0 && (
                <p className="text-success small mt-2 mb-0">🎉 You saved ₹49 on delivery!</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}