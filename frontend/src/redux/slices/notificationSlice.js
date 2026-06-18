import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { notificationAPI } from '../../services/api';

export const fetchNotifications = createAsyncThunk('notifications/fetch', async (_, { rejectWithValue }) => {
  try { const { data } = await notificationAPI.getAll(); return data; }
  catch (err) { return rejectWithValue(err.response?.data); }
});

export const markAllRead = createAsyncThunk('notifications/markRead', async (_, { rejectWithValue }) => {
  try { await notificationAPI.markRead(); return true; }
  catch (err) { return rejectWithValue(err.response?.data); }
});

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: { list: [], unreadCount: 0, loading: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.fulfilled, (s, a) => {
        s.list = a.payload.results || a.payload;
        s.unreadCount = s.list.filter(n => !n.is_read).length;
        s.loading = false;
      })
      .addCase(markAllRead.fulfilled, (s) => {
        s.list = s.list.map(n => ({ ...n, is_read: true }));
        s.unreadCount = 0;
      });
  }
});
export default notificationSlice.reducer;
