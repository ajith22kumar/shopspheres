// CartPage.js
import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCart, updateCartItem, removeCartItem } from '../../redux/slices/cartSlice';
import { toast } from 'react-toastify';

export function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, subtotal, loading } = useSelector((s) => s.cart);

  useEffect(() => { dispatch(fetchCart()); }, [dispatch]);

  const handleQtyChange = async (itemId, qty) => {
    if (qty < 1) { await dispatch(removeCartItem(itemId)); return; }
    await dispatch(updateCartItem({ itemId, quantity: qty }));
  };

  const handleRemove = async (itemId) => {
    await dispatch(removeCartItem(itemId));
    toast.success('Item removed');
  };

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-warning"></div></div>;

  return (
    <div className="container py-5">
      <h2 className="fw-bold mb-4">🛒 Shopping Cart ({items.length} items)</h2>
      {items.length === 0 ? (
        <div className="text-center py-5">
          <div style={{ fontSize: 80 }}>🛒</div>
          <h4 className="text-muted mt-3">Your cart is empty</h4>
          <Link to="/products" className="btn btn-warning mt-3">Start Shopping</Link>
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-lg-8">
            {items.map((item) => (
              <div key={item.id} className="card border-0 shadow-sm mb-3">
                <div className="card-body">
                  <div className="row align-items-center g-3">
                    <div className="col-3 col-md-2">
                      <img
                        src={item.product?.primary_image || 'https://via.placeholder.com/80'}
                        alt={item.product?.name}
                        className="img-fluid rounded"
                        style={{ maxHeight: 80, objectFit: 'contain' }}
                      />
                    </div>
                    <div className="col-9 col-md-6">
                      <Link to={`/products/${item.product?.slug}`} className="text-decoration-none text-dark fw-semibold">
                        {item.product?.name}
                      </Link>
                      <div className="text-muted small mt-1">{item.product?.brand_name}</div>
                      <button className="btn btn-link text-danger p-0 small" onClick={() => handleRemove(item.id)}>
                        <i className="bi bi-trash me-1"></i>Remove
                      </button>
                    </div>
                    <div className="col-6 col-md-2">
                      <div className="input-group input-group-sm">
                        <button className="btn btn-outline-secondary" onClick={() => handleQtyChange(item.id, item.quantity - 1)}>-</button>
                        <input type="text" className="form-control text-center" value={item.quantity} readOnly />
                        <button className="btn btn-outline-secondary" onClick={() => handleQtyChange(item.id, item.quantity + 1)}>+</button>
                      </div>
                    </div>
                    <div className="col-6 col-md-2 text-end">
                      <strong>₹{parseFloat(item.total_price).toLocaleString('en-IN')}</strong>
                      <div className="text-muted small">₹{parseFloat(item.unit_price).toLocaleString('en-IN')} each</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm sticky-top" style={{ top: 100 }}>
              <div className="card-body">
                <h5 className="fw-bold mb-3">Order Summary</h5>
                <div className="d-flex justify-content-between mb-2">
                  <span>Subtotal</span><span>₹{parseFloat(subtotal).toLocaleString('en-IN')}</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span>Shipping</span>
                  <span className={parseFloat(subtotal) >= 500 ? 'text-success' : ''}>
                    {parseFloat(subtotal) >= 500 ? 'FREE' : '₹49'}
                  </span>
                </div>
                <hr />
                <div className="d-flex justify-content-between fw-bold fs-5 mb-4">
                  <span>Total</span>
                  <span>₹{(parseFloat(subtotal) + (parseFloat(subtotal) >= 500 ? 0 : 49)).toLocaleString('en-IN')}</span>
                </div>
                <button onClick={() => navigate('/checkout')} className="btn btn-warning w-100 fw-bold">
                  Proceed to Checkout
                </button>
                <Link to="/products" className="btn btn-outline-secondary w-100 mt-2">Continue Shopping</Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CartPage;
