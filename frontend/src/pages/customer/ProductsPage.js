import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { fetchCategories, fetchBrands } from '../../redux/slices/productSlice';
import { productAPI } from '../../services/api';
import ProductCard from '../../components/common/ProductCard';

const SORT_OPTIONS = [
  { value: '-created_at', label: 'Newest First' },
  { value: 'price', label: 'Price: Low to High' },
  { value: '-price', label: 'Price: High to Low' },
  { value: '-average_rating', label: 'Top Rated' },
  { value: '-review_count', label: 'Most Reviewed' },
];

export default function ProductsPage() {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const { categories, brands } = useSelector((s) => s.products);

  const [products, setProducts] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [ordering, setOrdering] = useState('-created_at');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState('');

  // Load categories and brands once
  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchBrands());
  }, [dispatch]);

  // Sync category from URL
  useEffect(() => {
    const cat = searchParams.get('category') || '';
    setSelectedCategory(cat);
    setPage(1);
  }, [searchParams]);

  // Fetch products directly via API
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = {};
        const catFromUrl = searchParams.get('category') || selectedCategory;
        const search = searchParams.get('search') || '';

        if (search) params.search = search;
        if (catFromUrl) params.category = catFromUrl;
        if (selectedBrand) params.brand = selectedBrand;
        if (minPrice) params.min_price = minPrice;
        if (maxPrice) params.max_price = maxPrice;
        if (minRating) params.min_rating = minRating;
        params.ordering = ordering;
        params.page = page;

        const { data } = await productAPI.getProducts(params);
        const results = data.results || data || [];
        const count = data.count || results.length || 0;
        setProducts(results);
        setTotalCount(count);
      } catch (err) {
        console.error('Products fetch error:', err);
        setProducts([]);
        setTotalCount(0);
      }
      setLoading(false);
    };
    load();
  }, [searchParams, selectedCategory, selectedBrand,
      minPrice, maxPrice, minRating, ordering, page]);

  const totalPages = Math.ceil(totalCount / 12);
  const activeSearch = searchParams.get('search');
  const activeCategory = searchParams.get('category') || selectedCategory;

  const handleClear = () => {
    setSelectedCategory('');
    setSelectedBrand('');
    setMinPrice('');
    setMaxPrice('');
    setMinRating('');
    setOrdering('-created_at');
    setPage(1);
  };

  // Flatten categories including children
  const allCategories = [];
  categories.forEach((cat) => {
    allCategories.push(cat);
    if (cat.children && cat.children.length > 0) {
      cat.children.forEach((child) => allCategories.push({ ...child, hasParent: true }));
    }
  });

  return (
    <div className="container-fluid py-4">
      <div className="row">

        {/* ── Sidebar ── */}
        <div className={`col-lg-3 col-md-3 ${showFilters ? '' : 'd-none d-md-block'}`}>
          <div className="card border-0 shadow-sm" style={{ position: 'sticky', top: 80 }}>
            <div className="card-body p-3">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold mb-0">Filters</h6>
                <button onClick={handleClear} className="btn btn-sm btn-link text-muted p-0">
                  Clear All
                </button>
              </div>

              {/* Category */}
              <div className="mb-4">
                <h6 className="small text-muted text-uppercase fw-bold mb-2">Category</h6>
                <button
                  onClick={() => { setSelectedCategory(''); setPage(1); }}
                  className={`btn btn-sm w-100 text-start mb-1 ${!activeCategory ? 'btn-warning' : 'btn-light'}`}
                >
                  All Products
                </button>
                {allCategories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => { setSelectedCategory(cat.slug); setPage(1); }}
                    className={`btn btn-sm w-100 text-start mb-1 ${activeCategory === cat.slug ? 'btn-warning' : 'btn-light'}`}
                    style={{ paddingLeft: cat.hasParent ? 20 : 8 }}
                  >
                    <span className="small">{cat.hasParent ? '└ ' : ''}{cat.name}</span>
                    <span className="badge bg-secondary ms-1 float-end" style={{ fontSize: 10 }}>
                      {cat.product_count}
                    </span>
                  </button>
                ))}
              </div>

              {/* Brand */}
              <div className="mb-4">
                <h6 className="small text-muted text-uppercase fw-bold mb-2">Brand</h6>
                <div style={{ maxHeight: 200, overflowY: 'auto' }}>
                  {brands.map((brand) => (
                    <div key={brand.id} className="form-check mb-1">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        checked={selectedBrand === brand.slug}
                        onChange={() => {
                          setSelectedBrand(selectedBrand === brand.slug ? '' : brand.slug);
                          setPage(1);
                        }}
                        id={`brand-${brand.slug}`}
                      />
                      <label className="form-check-label small" htmlFor={`brand-${brand.slug}`}>
                        {brand.name}
                        <span className="text-muted ms-1" style={{ fontSize: 11 }}>
                          ({brand.product_count})
                        </span>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div className="mb-4">
                <h6 className="small text-muted text-uppercase fw-bold mb-2">Price Range</h6>
                <div className="d-flex gap-2 mb-2">
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    placeholder="Min ₹"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                  />
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    placeholder="Max ₹"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                  />
                </div>
                <button
                  onClick={() => setPage(1)}
                  className="btn btn-sm btn-outline-warning w-100"
                >
                  Apply
                </button>
              </div>

              {/* Rating */}
              <div className="mb-3">
                <h6 className="small text-muted text-uppercase fw-bold mb-2">Min Rating</h6>
                {[4, 3, 2, 1].map((r) => (
                  <div key={r} className="form-check">
                    <input
                      type="radio"
                      className="form-check-input"
                      name="rating"
                      checked={minRating === String(r)}
                      onChange={() => { setMinRating(String(r)); setPage(1); }}
                      id={`rating-${r}`}
                    />
                    <label className="form-check-label small" htmlFor={`rating-${r}`}>
                      {'⭐'.repeat(r)} & up
                    </label>
                  </div>
                ))}
                {minRating && (
                  <button
                    className="btn btn-link btn-sm p-0 text-muted"
                    onClick={() => { setMinRating(''); setPage(1); }}
                  >
                    Clear rating
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── Product Grid ── */}
        <div className="col-lg-9 col-md-9">

          {/* Header */}
          <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
            <div>
              {activeSearch && (
                <h5 className="mb-0">Results for: <em>"{activeSearch}"</em></h5>
              )}
              {activeCategory && !activeSearch && (
                <h5 className="mb-0 text-capitalize">
                  {activeCategory.replace(/-/g, ' ')}
                </h5>
              )}
              <span className="text-muted small">
                {loading ? 'Loading...' : `${totalCount} products found`}
              </span>
            </div>
            <div className="d-flex gap-2 align-items-center">
              <button
                className="btn btn-outline-secondary btn-sm d-md-none"
                onClick={() => setShowFilters(!showFilters)}
              >
                <i className="bi bi-filter me-1"></i>Filters
              </button>
              <select
                className="form-select form-select-sm"
                style={{ width: 200 }}
                value={ordering}
                onChange={(e) => { setOrdering(e.target.value); setPage(1); }}
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Active filter badges */}
          {(activeCategory || selectedBrand || minPrice || maxPrice || minRating) && (
            <div className="d-flex gap-2 flex-wrap mb-3">
              {activeCategory && (
                <span className="badge bg-warning text-dark py-2 px-3">
                  📁 {activeCategory.replace(/-/g, ' ')}
                  <button
                    className="btn-close ms-2"
                    style={{ fontSize: 8 }}
                    onClick={() => { setSelectedCategory(''); setPage(1); }}
                  />
                </span>
              )}
              {selectedBrand && (
                <span className="badge bg-info text-dark py-2 px-3">
                  🏷️ {selectedBrand}
                  <button
                    className="btn-close ms-2"
                    style={{ fontSize: 8 }}
                    onClick={() => { setSelectedBrand(''); setPage(1); }}
                  />
                </span>
              )}
              {(minPrice || maxPrice) && (
                <span className="badge bg-secondary py-2 px-3">
                  💰 ₹{minPrice || 0} - ₹{maxPrice || '∞'}
                  <button
                    className="btn-close ms-2"
                    style={{ fontSize: 8, filter: 'invert(1)' }}
                    onClick={() => { setMinPrice(''); setMaxPrice(''); setPage(1); }}
                  />
                </span>
              )}
              {minRating && (
                <span className="badge bg-success py-2 px-3">
                  ⭐ {minRating}+ stars
                  <button
                    className="btn-close ms-2"
                    style={{ fontSize: 8, filter: 'invert(1)' }}
                    onClick={() => { setMinRating(''); setPage(1); }}
                  />
                </span>
              )}
              <button onClick={handleClear} className="btn btn-sm btn-outline-danger">
                Clear All
              </button>
            </div>
          )}

          {/* Products Grid */}
          {loading ? (
            <div className="row row-cols-2 row-cols-sm-2 row-cols-lg-3 g-3">
              {[1,2,3,4,5,6].map((i) => (
                <div key={i} className="col">
                  <div className="card border-0 shadow-sm h-100 placeholder-glow">
                    <div
                      className="placeholder bg-secondary w-100"
                      style={{ height: 200, borderRadius: '8px 8px 0 0' }}
                    ></div>
                    <div className="card-body">
                      <p className="placeholder-glow mb-2">
                        <span className="placeholder col-8 bg-secondary"></span>
                      </p>
                      <p className="placeholder-glow mb-2">
                        <span className="placeholder col-5 bg-secondary"></span>
                      </p>
                      <p className="placeholder-glow">
                        <span className="placeholder col-4 bg-warning"></span>
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-5">
              <div style={{ fontSize: 80 }}>🔍</div>
              <h4 className="text-muted mt-3">No products found</h4>
              <p className="text-muted">Try adjusting your filters or search terms</p>
              <button onClick={handleClear} className="btn btn-warning mt-2">
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div className="row row-cols-2 row-cols-sm-2 row-cols-lg-3 row-cols-xl-4 g-3">
                {products.map((product) => (
                  <div key={product.id} className="col">
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <nav className="mt-4 d-flex justify-content-center">
                  <ul className="pagination">
                    <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                      <button className="page-link" onClick={() => setPage(page - 1)}>«</button>
                    </li>
                    {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                      const p = page <= 4 ? i + 1 : page - 3 + i;
                      if (p < 1 || p > totalPages) return null;
                      return (
                        <li key={p} className={`page-item ${p === page ? 'active' : ''}`}>
                          <button className="page-link" onClick={() => setPage(p)}>
                            {p}
                          </button>
                        </li>
                      );
                    })}
                    <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}>
                      <button className="page-link" onClick={() => setPage(page + 1)}>»</button>
                    </li>
                  </ul>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}