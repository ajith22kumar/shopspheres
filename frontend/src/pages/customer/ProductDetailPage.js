import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductDetail } from '../../redux/slices/productSlice';
import { addToCart } from '../../redux/slices/cartSlice';
import { toggleWishlist, fetchWishlist } from '../../redux/slices/wishlistSlice';
import { productAPI } from '../../services/api';
import { toast } from 'react-toastify';

const FALLBACK = 'https://via.placeholder.com/500x500?text=No+Image';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentProduct: product, loading } = useSelector((s) => s.products);
  const { isAuthenticated } = useSelector((s) => s.auth);
  const { products: wishlistProducts } = useSelector((s) => s.wishlist);
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', body: '' });
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const isWishlisted = wishlistProducts.some((p) => p.id === product?.id);

  useEffect(() => {
    dispatch(fetchProductDetail(slug));
  }, [dispatch, slug]);

  useEffect(() => {
    if (product?.id) {
      productAPI.getReviews(product.id).then(({ data }) => setReviews(data.results || data)).catch(() => {});
    }
  }, [product]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    try {
      await dispatch(addToCart({ product_id: product.id, quantity: qty })).unwrap();
      toast.success(`Added ${qty} item(s) to cart!`);
    } catch (err) {
      toast.error(err?.error || 'Failed to add to cart');
    }
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    navigate('/checkout');
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    await dispatch(toggleWishlist(product.id));
    await dispatch(fetchWishlist());
    toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist!');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { navigate('/login'); return; }
    if (!reviewForm.title.trim()) { toast.error('Please enter a review title'); return; }
    if (!reviewForm.body.trim()) { toast.error('Please enter review details'); return; }
    setReviewLoading(true);
    try {
      const { data } = await productAPI.createReview(product.id, reviewForm);
      setReviews((prev) => [data, ...prev]);
      setReviewForm({ rating: 5, title: '', body: '' });
      toast.success('Review submitted successfully!');
      setReviewSubmitted(true);
      // Refresh product to update rating
      dispatch(fetchProductDetail(product.slug));
    } catch (err) {
      const errMsg = err.response?.data?.detail ||
                     err.response?.data?.non_field_errors?.[0] ||
                     err.response?.data?.title?.[0] ||
                     'Failed to submit review. Please try again.';
      toast.error(errMsg);
    }
    setReviewLoading(false);
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-warning" role="status"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container py-5 text-center">
        <h3>Product not found</h3>
        <button onClick={() => navigate('/products')} className="btn btn-warning mt-3">Back to Products</button>
      </div>
    );
  }

  const images = product.images?.length > 0 ? product.images : [{ image: FALLBACK }];
  const price = parseFloat(product.effective_price);
  const originalPrice = parseFloat(product.price);
  const discountPct = product.discount_percentage;

  return (
    <div className="container py-4">
      {/* Breadcrumb */}
      <nav aria-label="breadcrumb" className="mb-4">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><a href="/">Home</a></li>
          <li className="breadcrumb-item"><a href="/products">Products</a></li>
          {product.category_name && <li className="breadcrumb-item"><a href={`/products?category=${product.category_name.toLowerCase()}`}>{product.category_name}</a></li>}
          <li className="breadcrumb-item active">{product.name}</li>
        </ol>
      </nav>

      <div className="row g-4">
        {/* Images */}
        <div className="col-md-5">
          <div className="card border-0 shadow-sm p-3 mb-3">
            <img
              src={images[activeImg]?.image || FALLBACK}
              alt={product.name}
              className="w-100 rounded"
              style={{ maxHeight: 420, objectFit: 'contain' }}
              onError={(e) => { e.target.src = FALLBACK; }}
            />
          </div>
          <div className="d-flex gap-2 overflow-auto">
            {images.map((img, idx) => (
              <img
                key={idx}
                src={img.image || FALLBACK}
                alt=""
                className={`rounded border ${activeImg === idx ? 'border-warning border-2' : 'border-light'}`}
                style={{ width: 64, height: 64, objectFit: 'contain', cursor: 'pointer', padding: 4 }}
                onClick={() => setActiveImg(idx)}
                onError={(e) => { e.target.src = FALLBACK; }}
              />
            ))}
          </div>
        </div>

        {/* Details */}
        <div className="col-md-7">
          {product.brand_name && (
            <span className="badge bg-secondary mb-2">{product.brand_name}</span>
          )}
          <h1 className="h3 fw-bold mb-2">{product.name}</h1>

          {/* Rating */}
          <div className="d-flex align-items-center gap-2 mb-3">
            <div className="d-flex gap-1">
              {[1,2,3,4,5].map((s) => (
                <i key={s} className={`bi ${s <= Math.round(product.average_rating) ? 'bi-star-fill text-warning' : 'bi-star text-muted'}`}></i>
              ))}
            </div>
            <span className="text-warning fw-bold">{product.average_rating}</span>
            <span className="text-muted">({product.review_count?.toLocaleString()} reviews)</span>
          </div>

          {/* Price */}
          <div className="mb-3">
            <span className="fs-2 fw-bold text-dark">₹{price.toLocaleString('en-IN')}</span>
            {discountPct > 0 && (
              <>
                <span className="text-muted text-decoration-line-through ms-3">₹{originalPrice.toLocaleString('en-IN')}</span>
                <span className="badge bg-success ms-2 fs-6">{discountPct}% off</span>
              </>
            )}
          </div>
          {discountPct > 0 && (
            <p className="text-success small fw-semibold">
              You save ₹{(originalPrice - price).toLocaleString('en-IN')}
            </p>
          )}

          <hr />

          {/* Stock */}
          <div className="mb-3">
            {product.stock > 10 ? (
              <span className="text-success fw-semibold"><i className="bi bi-check-circle me-1"></i>In Stock</span>
            ) : product.stock > 0 ? (
              <span className="text-warning fw-semibold"><i className="bi bi-exclamation-circle me-1"></i>Only {product.stock} left in stock!</span>
            ) : (
              <span className="text-danger fw-semibold"><i className="bi bi-x-circle me-1"></i>Out of Stock</span>
            )}
          </div>

          {/* Short description */}
          {product.short_description && (
            <p className="text-muted mb-3">{product.short_description}</p>
          )}

          {/* Qty + CTA */}
          {product.stock > 0 && (
            <>
              <div className="d-flex align-items-center gap-3 mb-3">
                <label className="fw-semibold">Qty:</label>
                <div className="input-group" style={{ width: 120 }}>
                  <button className="btn btn-outline-secondary" onClick={() => setQty(Math.max(1, qty - 1))}>-</button>
                  <input type="number" className="form-control text-center" value={qty} readOnly />
                  <button className="btn btn-outline-secondary" onClick={() => setQty(Math.min(product.stock, qty + 1))}>+</button>
                </div>
              </div>
              <div className="d-flex gap-2 mb-3 flex-wrap">
                <button className="btn btn-warning px-4 fw-bold" onClick={handleAddToCart}>
                  <i className="bi bi-cart-plus me-2"></i>Add to Cart
                </button>
                <button className="btn btn-danger px-4 fw-bold" onClick={handleBuyNow}>
                  <i className="bi bi-lightning me-2"></i>Buy Now
                </button>
                <button className={`btn ${isWishlisted ? 'btn-danger' : 'btn-outline-danger'} px-3`} onClick={handleWishlist}>
                  <i className={`bi ${isWishlisted ? 'bi-heart-fill' : 'bi-heart'}`}></i>
                </button>
              </div>
            </>
          )}

          {/* Delivery */}
          <div className="card bg-light border-0 p-3 mb-3">
            <div className="d-flex gap-3 flex-wrap">
              <span><i className="bi bi-truck me-1 text-success"></i><small>Free delivery on orders ₹499+</small></span>
              <span><i className="bi bi-arrow-return-left me-1 text-primary"></i><small>7-day returns</small></span>
              <span><i className="bi bi-shield-check me-1 text-warning"></i><small>Secure payments</small></span>
            </div>
          </div>

          {/* Seller */}
          <p className="text-muted small">
            Sold by: <strong>{product.seller_name}</strong>
          </p>
        </div>
      </div>

      {/* Description */}
      <div className="row mt-4">
        <div className="col-12">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h4 className="fw-bold mb-3">Product Description</h4>
              <p className="text-muted" style={{ lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{product.description}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="row mt-4">
        <div className="col-12">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h4 className="fw-bold mb-4">Customer Reviews</h4>

              {/* Summary */}
              <div className="d-flex align-items-center gap-4 mb-4 p-3 bg-light rounded">
                <div className="text-center">
                  <div className="display-4 fw-bold text-warning">{product.average_rating}</div>
                  <div className="d-flex justify-content-center gap-1">
                    {[1,2,3,4,5].map((s) => (
                      <i key={s} className={`bi ${s <= Math.round(product.average_rating) ? 'bi-star-fill text-warning' : 'bi-star text-muted'}`}></i>
                    ))}
                  </div>
                  <small className="text-muted">{product.review_count} reviews</small>
                </div>
              </div>

              {/* Write a review */}
              {isAuthenticated && (
  <form onSubmit={handleReviewSubmit} className="mb-4 p-3 border rounded">
    <h6 className="fw-bold mb-3">Write a Review</h6>
    {reviewSubmitted ? (
      <div className="alert alert-success py-2">
        ✅ Your review has been submitted! Thank you.
      </div>
    ) : (
      <>
        <div className="mb-2">
          <label className="form-label small fw-semibold">Rating</label>
          <select className="form-select form-select-sm" style={{ width: 150 }}
            value={reviewForm.rating}
            onChange={(e) => setReviewForm({ ...reviewForm, rating: +e.target.value })}>
            {[5,4,3,2,1].map((r) => (
              <option key={r} value={r}>{'⭐'.repeat(r)} ({r})</option>
            ))}
          </select>
        </div>
        <div className="mb-2">
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Review title (e.g. Great product!)"
            value={reviewForm.title}
            onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
            required
            minLength={3}
          />
        </div>
        <div className="mb-2">
          <textarea
            className="form-control form-control-sm"
            rows={3}
            placeholder="Share your experience with this product..."
            value={reviewForm.body}
            onChange={(e) => setReviewForm({ ...reviewForm, body: e.target.value })}
            required
            minLength={10}
          />
        </div>
        <button type="submit" className="btn btn-warning btn-sm" disabled={reviewLoading}>
          {reviewLoading
            ? <><span className="spinner-border spinner-border-sm me-1"></span>Submitting...</>
            : '⭐ Submit Review'}
        </button>
      </>
    )}
  </form>
)}

              {/* Reviews list */}
              {reviews.length === 0 ? (
                <p className="text-muted">No reviews yet. Be the first to review!</p>
              ) : (
                reviews.map((r) => (
                  <div key={r.id} className="border-bottom pb-3 mb-3">
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <div className="d-flex gap-1 mb-1">
                          {[1,2,3,4,5].map((s) => (
                            <i key={s} className={`bi ${s <= r.rating ? 'bi-star-fill text-warning' : 'bi-star text-muted'} small`}></i>
                          ))}
                        </div>
                        <strong>{r.title}</strong>
                        {r.is_verified_purchase && (
                          <span className="badge bg-success ms-2 small">✓ Verified Purchase</span>
                        )}
                      </div>
                      <small className="text-muted">{new Date(r.created_at).toLocaleDateString('en-IN')}</small>
                    </div>
                    <p className="mt-2 mb-1 text-muted">{r.body}</p>
                    <small className="text-muted">by {r.user_name}</small>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
