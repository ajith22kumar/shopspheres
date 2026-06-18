import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { cartAPI } from '../../services/api';

export const fetchCart = createAsyncThunk('cart/fetch', async (_, { rejectWithValue }) => {
  try { const { data } = await cartAPI.getCart(); return data; }
  catch (err) { return rejectWithValue(err.response?.data); }
});

export const addToCart = createAsyncThunk('cart/add', async (payload, { rejectWithValue }) => {
  try { const { data } = await cartAPI.addItem(payload); return data; }
  catch (err) { return rejectWithValue(err.response?.data); }
});

export const updateCartItem = createAsyncThunk('cart/update', async ({ itemId, quantity }, { rejectWithValue }) => {
  try { const { data } = await cartAPI.updateItem(itemId, { quantity }); return data; }
  catch (err) { return rejectWithValue(err.response?.data); }
});

export const removeCartItem = createAsyncThunk('cart/remove', async (itemId, { rejectWithValue }) => {
  try { const { data } = await cartAPI.removeItem(itemId); return data; }
  catch (err) { return rejectWithValue(err.response?.data); }
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [], subtotal: 0, total_items: 0, loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    const setCart = (state, action) => {
      state.loading = false;
      if (action.payload) {
        state.items = action.payload.items || [];
        state.subtotal = action.payload.subtotal || 0;
        state.total_items = action.payload.total_items || 0;
      }
    };
    builder
      .addCase(fetchCart.pending, (s) => { s.loading = true; })
      .addCase(fetchCart.fulfilled, setCart)
      .addCase(addToCart.fulfilled, setCart)
      .addCase(updateCartItem.fulfilled, setCart)
      .addCase(removeCartItem.fulfilled, setCart)
      .addMatcher((action) => action.type.endsWith('/rejected'), (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export default cartSlice.reducer;
