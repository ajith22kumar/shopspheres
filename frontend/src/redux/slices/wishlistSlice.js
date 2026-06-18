import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { wishlistAPI } from '../../services/api';

export const fetchWishlist = createAsyncThunk('wishlist/fetch', async (_, { rejectWithValue }) => {
  try { const { data } = await wishlistAPI.getWishlist(); return data; }
  catch (err) { return rejectWithValue(err.response?.data); }
});

export const toggleWishlist = createAsyncThunk('wishlist/toggle', async (product_id, { rejectWithValue }) => {
  try { const { data } = await wishlistAPI.toggle({ product_id }); return data; }
  catch (err) { return rejectWithValue(err.response?.data); }
});

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: { products: [], product_count: 0, loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.fulfilled, (s, a) => { s.products = a.payload.products || []; s.product_count = a.payload.product_count || 0; s.loading = false; })
      .addCase(toggleWishlist.fulfilled, (s, a) => { s.loading = false; })
      .addMatcher((a) => a.type.startsWith('wishlist/') && a.type.endsWith('/pending'), (s) => { s.loading = true; })
      .addMatcher((a) => a.type.startsWith('wishlist/') && a.type.endsWith('/rejected'), (s, a) => { s.loading = false; s.error = a.payload; });
  }
});
export default wishlistSlice.reducer;
