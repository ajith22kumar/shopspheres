import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchWishlist, toggleWishlist } from '../../redux/slices/wishlistSlice';
import { addToCart } from '../../redux/slices/cartSlice';
import { toast } from 'react-toastify';

export default function WishlistPage() {
  const dispatch = useDispatch();
  const { products, loading } = useSelector((s) => s.wishlist);

  useEffect(() => { dispatch(fetchWishlist()); }, [dispatch]);

  const handleRemove = async (productId) => {
    await dispatch(toggleWishlist(productId));
    await dispatch(fetchWishlist());
    toast.success('Removed from wishlist');
  };

  const handleAddToCart = async (productId) => {
    try {
      await dispatch(addToCart({ product_id: productId, quantity: 1 })).unwrap();
      toast.success('Added to cart!');
    } catch { toast.error('Failed to add to cart'); }
  };

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-warning"></div></div>;

  return (
    <div className="container py-5">
      <h2 className="fw-bold mb-4">❤️ My Wishlist ({products.length} items)</h2>
      {products.length === 0 ? (
        <div className="text-center py-5">
          <div style={{ fontSize: 80 }}>💝</div>
          <h4 className="text-muted mt-3">Your wishlist is empty</h4>
          <p className="text-muted">Save items you love for later</p>
          <Link to="/products" className="btn btn-warning mt-2">Discover Products</Link>
        </div>
      ) : (
        <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-3">
          {products.map((product) => (
            <div key={product.id} className="col">
              <div className="card border-0 shadow-sm h-100">
                <div className="position-relative">
                  <Link to={`/products/${product.slug}`}>
                    <img
                      src={product.primary_image || 'https://via.placeholder.com/300'}
                      alt={product.name}
                      className="card-img-top"
                      style={{ height: 200, objectFit: 'contain', padding: 8, background: '#f8f9fa' }}
                      onError={(e) => { e.target.src = 'https://via.placeholder.com/300'; }}
                    />
                  </Link>
                  <button
                    className="btn btn-danger btn-sm position-absolute top-0 end-0 m-2 rounded-circle"
                    style={{ width: 32, height: 32, padding: 0 }}
                    onClick={() => handleRemove(product.id)}
                    title="Remove from wishlist"
                  >
                    <i className="bi bi-x" style={{ fontSize: 16 }}></i>
                  </button>
                  {product.discount_percentage > 0 && (
                    <span className="badge bg-danger position-absolute top-0 start-0 m-2">-{product.discount_percentage}%</span>
                  )}
                </div>
                <div className="card-body d-flex flex-column p-3">
                  <Link to={`/products/${product.slug}`} className="text-decoration-none text-dark">
                    <h6 className="card-title small fw-semibold mb-1" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {product.name}
                    </h6>
                  </Link>
                  <div className="d-flex align-items-baseline gap-2 mb-2 mt-1">
                    <span className="fw-bold">₹{parseFloat(product.effective_price).toLocaleString('en-IN')}</span>
                    {product.discount_percentage > 0 && (
                      <span className="text-muted text-decoration-line-through small">₹{parseFloat(product.price).toLocaleString('en-IN')}</span>
                    )}
                  </div>
                  {product.stock === 0 ? (
                    <span className="text-danger small mb-2">Out of Stock</span>
                  ) : (
                    <span className="text-success small mb-2">In Stock</span>
                  )}
                  <button
                    className="btn btn-warning btn-sm mt-auto"
                    onClick={() => handleAddToCart(product.id)}
                    disabled={product.stock === 0}
                  >
                    <i className="bi bi-cart-plus me-1"></i>Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
