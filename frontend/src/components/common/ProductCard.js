import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../../redux/slices/cartSlice';
import { toggleWishlist, fetchWishlist } from '../../redux/slices/wishlistSlice';
import { toast } from 'react-toastify';

const StarRating = ({ rating, count }) => {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <i
        key={i}
        className={`bi ${i <= Math.round(rating) ? 'bi-star-fill text-warning' : 'bi-star text-muted'}`}
        style={{ fontSize: 12 }}
      ></i>
    );
  }
  return (
    <span className="d-flex align-items-center gap-1">
      {stars}
      <span className="text-muted" style={{ fontSize: 12 }}>({count?.toLocaleString()})</span>
    </span>
  );
};

const FALLBACK_IMG = 'https://placehold.co/300x300/f8f9fa/6c757d?text=No+Image';

const getImageSrc = (url) => {
  if (!url) return FALLBACK_IMG;
  if (url.startsWith('http')) return url;
  if (url.startsWith('/')) return `http://localhost:8000${url}`;
  return FALLBACK_IMG;
};

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((s) => s.auth);
  const { products: wishlistProducts } = useSelector((s) => s.wishlist);
  const isWishlisted = wishlistProducts.some((p) => p.id === product.id);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { navigate('/login'); return; }
    try {
      await dispatch(addToCart({ product_id: product.id, quantity: 1 })).unwrap();
      toast.success('Added to cart!');
    } catch (err) {
      toast.error(err?.error || 'Failed to add to cart');
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { navigate('/login'); return; }
    try {
      await dispatch(toggleWishlist(product.id)).unwrap();
      await dispatch(fetchWishlist());
      toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist!');
    } catch {
      toast.error('Failed to update wishlist');
    }
  };

  const discountPct = product.discount_percentage;
  const price = parseFloat(product.effective_price);
  const originalPrice = parseFloat(product.price);

  return (
    <div className="card h-100 border-0 shadow-sm product-card" style={{ borderRadius: 8, overflow: 'hidden', transition: 'transform 0.2s, box-shadow 0.2s' }}>
      {/* Image */}
      <div className="position-relative" style={{ paddingTop: '75%', background: '#f8f9fa' }}>
        <Link to={`/products/${product.slug}`}>
          <img
            src={getImageSrc(product.primary_image)}
            alt={product.name}
            className="position-absolute w-100 h-100 top-0 start-0"
            style={{ objectFit: 'contain', padding: 8 }}
            onError={(e) => { e.target.src = FALLBACK_IMG; }}
          />
        </Link>
        {discountPct > 0 && (
          <span className="position-absolute top-0 start-0 badge bg-danger m-2" style={{ fontSize: 11 }}>
            -{discountPct}%
          </span>
        )}
        {product.stock <= 5 && product.stock > 0 && (
          <span className="position-absolute top-0 end-0 badge bg-warning text-dark m-2" style={{ fontSize: 10 }}>
            Only {product.stock} left
          </span>
        )}
        {product.stock === 0 && (
          <div className="position-absolute inset-0 d-flex align-items-center justify-content-center"
            style={{ background: 'rgba(0,0,0,0.4)', top: 0, left: 0, right: 0, bottom: 0 }}>
            <span className="badge bg-dark fs-6">Out of Stock</span>
          </div>
        )}
        {/* Wishlist btn */}
        <button
          className={`position-absolute top-0 end-0 btn btn-sm m-1 rounded-circle p-1 ${isWishlisted ? 'btn-danger' : 'btn-light'}`}
          onClick={handleWishlist}
          style={{ width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          title={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <i className={`bi ${isWishlisted ? 'bi-heart-fill' : 'bi-heart'}`} style={{ fontSize: 14 }}></i>
        </button>
      </div>

      {/* Body */}
      <div className="card-body d-flex flex-column p-3">
        {product.brand_name && (
          <span className="text-muted small text-uppercase fw-semibold" style={{ fontSize: 11 }}>{product.brand_name}</span>
        )}
        <Link to={`/products/${product.slug}`} className="text-decoration-none text-dark">
          <h6 className="card-title mb-1 fw-semibold" style={{ fontSize: 14, lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {product.name}
          </h6>
        </Link>

        {/* Rating */}
        <div className="mb-2">
          <StarRating rating={product.average_rating} count={product.review_count} />
        </div>

        {/* Price */}
        <div className="d-flex align-items-baseline gap-2 mb-3">
          <span className="fw-bold text-dark" style={{ fontSize: 18 }}>₹{price.toLocaleString('en-IN')}</span>
          {discountPct > 0 && (
            <span className="text-muted text-decoration-line-through small">₹{originalPrice.toLocaleString('en-IN')}</span>
          )}
          {discountPct > 0 && (
            <span className="text-success small fw-semibold">{discountPct}% off</span>
          )}
        </div>

        {/* CTA */}
        <div className="mt-auto d-flex gap-2">
          <button
            className="btn btn-warning btn-sm flex-grow-1 fw-semibold"
            onClick={handleAddToCart}
            disabled={product.stock === 0}
          >
            <i className="bi bi-cart-plus me-1"></i>
            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
          <Link to={`/products/${product.slug}`} className="btn btn-outline-secondary btn-sm">
            <i className="bi bi-eye"></i>
          </Link>
        </div>
      </div>
    </div>
  );
}
