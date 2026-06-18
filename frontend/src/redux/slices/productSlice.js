import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { productAPI } from '../../services/api';

export const fetchProducts = createAsyncThunk('products/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const { data } = await productAPI.getProducts(params);
    return data;
  } catch (err) { return rejectWithValue(err.response?.data); }
});

export const fetchProductDetail = createAsyncThunk('products/fetchOne', async (slug, { rejectWithValue }) => {
  try { const { data } = await productAPI.getProduct(slug); return data; }
  catch (err) { return rejectWithValue(err.response?.data); }
});

export const fetchFeatured = createAsyncThunk('products/featured', async (_, { rejectWithValue }) => {
  try { const { data } = await productAPI.getFeatured(); return data; }
  catch (err) { return rejectWithValue(err.response?.data); }
});

export const fetchCategories = createAsyncThunk('products/categories', async (_, { rejectWithValue }) => {
  try { const { data } = await productAPI.getCategories(); return data; }
  catch (err) { return rejectWithValue(err.response?.data); }
});

export const fetchBrands = createAsyncThunk('products/brands', async (_, { rejectWithValue }) => {
  try { const { data } = await productAPI.getBrands(); return data; }
  catch (err) { return rejectWithValue(err.response?.data); }
});

const productSlice = createSlice({
  name: 'products',
  initialState: {
    list: [], count: 0, next: null, previous: null,
    featured: [], categories: [], brands: [],
    currentProduct: null, loading: false, error: null,
    filters: { search: '', category: '', brand: '', min_price: '', max_price: '', min_rating: '', ordering: '-created_at' },
  },
  reducers: {
    setFilters: (state, action) => { state.filters = { ...state.filters, ...action.payload }; },
    clearFilters: (state) => { state.filters = { search: '', category: '', brand: '', min_price: '', max_price: '', min_rating: '', ordering: '-created_at' }; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (s) => { s.loading = true; })
      .addCase(fetchProducts.fulfilled, (s, a) => { s.loading = false; s.list = a.payload.results || a.payload; s.count = a.payload.count; s.next = a.payload.next; s.previous = a.payload.previous; })
      .addCase(fetchProductDetail.fulfilled, (s, a) => { s.currentProduct = a.payload; s.loading = false; })
      .addCase(fetchFeatured.fulfilled, (s, a) => { s.featured = a.payload; })
      .addCase(fetchCategories.fulfilled, (s, a) => { s.categories = a.payload.results || a.payload; })
      .addCase(fetchBrands.fulfilled, (s, a) => { s.brands = a.payload.results || a.payload; })
      .addMatcher((a) => a.type.startsWith('products/') && a.type.endsWith('/pending'), (s) => { s.loading = true; s.error = null; })
      .addMatcher((a) => a.type.startsWith('products/') && a.type.endsWith('/rejected'), (s, a) => { s.loading = false; s.error = a.payload; });
  }
});

export const { setFilters, clearFilters } = productSlice.actions;
export default productSlice.reducer;
