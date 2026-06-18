import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { orderAPI } from '../../services/api';

export const fetchOrders = createAsyncThunk('orders/fetch', async (_, { rejectWithValue }) => {
  try { const { data } = await orderAPI.getOrders(); return data; }
  catch (err) { return rejectWithValue(err.response?.data); }
});

export const createOrder = createAsyncThunk('orders/create', async (payload, { rejectWithValue }) => {
  try { const { data } = await orderAPI.createOrder(payload); return data; }
  catch (err) { return rejectWithValue(err.response?.data); }
});

export const cancelOrder = createAsyncThunk('orders/cancel', async (id, { rejectWithValue }) => {
  try { const { data } = await orderAPI.cancelOrder(id); return data; }
  catch (err) { return rejectWithValue(err.response?.data); }
});

const orderSlice = createSlice({
  name: 'orders',
  initialState: { list: [], currentOrder: null, loading: false, error: null },
  reducers: { setCurrentOrder: (s, a) => { s.currentOrder = a.payload; } },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.fulfilled, (s, a) => { s.list = a.payload.results || a.payload; s.loading = false; })
      .addCase(createOrder.fulfilled, (s, a) => { s.currentOrder = a.payload; s.loading = false; })
      .addCase(cancelOrder.fulfilled, (s, a) => {
        const updated = a.payload.order;
        s.list = s.list.map(o => o.id === updated.id ? updated : o);
        s.loading = false;
      })
      .addMatcher((a) => a.type.startsWith('orders/') && a.type.endsWith('/pending'), (s) => { s.loading = true; s.error = null; })
      .addMatcher((a) => a.type.startsWith('orders/') && a.type.endsWith('/rejected'), (s, a) => { s.loading = false; s.error = a.payload; });
  }
});
export const { setCurrentOrder } = orderSlice.actions;
export default orderSlice.reducer;
