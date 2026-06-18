import axios from 'axios';

const BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

// Request interceptor — attach access token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor — auto-refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refresh = localStorage.getItem('refresh_token');
        const { data } = await axios.post(`${BASE_URL}/auth/token/refresh/`, { refresh });
        localStorage.setItem('access_token', data.access);
        original.headers.Authorization = `Bearer ${data.access}`;
        return api(original);
      } catch {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ---- Auth ----
export const authAPI = {
  register: (data) => api.post('/auth/register/', data),
  login: (data) => api.post('/auth/login/', data),
  logout: (data) => api.post('/auth/logout/', data),
  getProfile: () => api.get('/profile/'),
  updateProfile: (data) => api.patch('/profile/', data),
  changePassword: (data) => api.put('/profile/change-password/', data),
  forgotPassword: (data) => api.post('/auth/forgot-password/', data),
  resetPassword: (data) => api.post('/auth/reset-password/', data),
  getAddresses: () => api.get('/addresses/'),
  createAddress: (data) => api.post('/addresses/', data),
  updateAddress: (id, data) => api.put(`/addresses/${id}/`, data),
  deleteAddress: (id) => api.delete(`/addresses/${id}/`),
};

// ---- Products ----
export const productAPI = {
  getProducts: (params) => api.get('/products/', { params }),
  getProduct: (slug) => api.get(`/products/${slug}/`),
  getFeatured: () => api.get('/products/featured/'),
  getSellerProducts: () => api.get('/products/seller_products/'),
  createProduct: (data) => api.post('/products/', data),
  updateProduct: (slug, data) => api.patch(`/products/${slug}/`, data),
  deleteProduct: (slug) => api.delete(`/products/${slug}/`),
  uploadImages: (slug, formData) => api.post(`/products/${slug}/upload_image/`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getCategories: () => api.get('/categories/'),
  createCategory: (data) => api.post('/categories/', data),
  updateCategory: (slug, data) => api.patch(`/categories/${slug}/`, data),
  deleteCategory: (slug) => api.delete(`/categories/${slug}/`),
  getBrands: () => api.get('/brands/'),
  createBrand: (data) => api.post('/brands/', data),
  updateBrand: (slug, data) => api.patch(`/brands/${slug}/`, data),
  deleteBrand: (slug) => api.delete(`/brands/${slug}/`),
  getReviews: (productId) => api.get(`/products/${productId}/reviews/`),
  createReview: (productId, data) => api.post(`/products/${productId}/reviews/`, data),
  updateReview: (reviewId, data) => api.patch(`/reviews/${reviewId}/`, data),
  deleteReview: (reviewId) => api.delete(`/reviews/${reviewId}/`),
};

// ---- Cart ----
export const cartAPI = {
  getCart: () => api.get('/cart/'),
  addItem: (data) => api.post('/cart/add/', data),
  updateItem: (itemId, data) => api.put(`/cart/update/${itemId}/`, data),
  removeItem: (itemId) => api.delete(`/cart/remove/${itemId}/`),
  clearCart: () => api.delete('/cart/clear/'),
};

// ---- Wishlist ----
export const wishlistAPI = {
  getWishlist: () => api.get('/wishlist/'),
  toggle: (data) => api.post('/wishlist/toggle/', data),
};

// ---- Orders ----
export const orderAPI = {
  getOrders: () => api.get('/orders/'),
  getOrder: (id) => api.get(`/orders/${id}/`),
  createOrder: (data) => api.post('/orders/create/', data),
  cancelOrder: (id) => api.post(`/orders/${id}/cancel/`),
  updateStatus: (id, data) => api.patch(`/orders/${id}/status/`, data),
};

// ---- Payments ----
export const paymentAPI = {
  createPayment: (data) => api.post('/payments/create/', data),
  verifyPayment: (data) => api.post('/payments/verify/', data),
};

// ---- Notifications ----
export const notificationAPI = {
  getAll: () => api.get('/notifications/'),
  markRead: () => api.post('/notifications/mark-read/'),
};

// ---- Analytics ----
export const analyticsAPI = {
  getAdminDashboard: () => api.get('/analytics/admin/'),
  getSellerDashboard: () => api.get('/analytics/seller/'),
};

export default api;
