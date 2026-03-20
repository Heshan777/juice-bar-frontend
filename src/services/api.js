// client/src/services/api.js — Centralized Axios API service

import axios from 'axios';
import { API_BASE_URL } from '../config/env';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { 'Content-Type': 'application/json' },
    timeout: 15000,
});

const RETRYABLE_STATUSES = new Set([408, 500, 502, 503, 504]);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Auto-attach JWT token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('splashbar_token'); // must match AuthContext key
    if (token) config.headers.Authorization = `Bearer ${token}`;
    config.metadata = {
        retryCount: config.metadata?.retryCount || 0,
        retryEnabled: config.retry !== false,
    };
    return config;
});

// Global error interceptor — log 401s for debugging
api.interceptors.response.use(
    res => res,
    async (err) => {
        const { config, response } = err;
        const canRetry = Boolean(
            config &&
            config.metadata?.retryEnabled &&
            config.metadata.retryCount < 2 &&
            (!response || RETRYABLE_STATUSES.has(response.status))
        );

        if (canRetry) {
            config.metadata.retryCount += 1;
            await sleep(300 * config.metadata.retryCount);
            return api(config);
        }

        if (err.response?.status === 401) {
            console.warn('API 401 — token may be expired');
        }
        return Promise.reject(err);
    }
);

export function extractApiErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
    if (!err) return fallback;
    if (typeof err === 'string') return err;

    const serverMessage = err.response?.data?.message || err.response?.data?.error;
    if (serverMessage) return serverMessage;

    if (err.code === 'ECONNABORTED') {
        return 'The request timed out. Please check your connection and try again.';
    }

    if (!err.response) {
        return 'Network error. Please check your internet connection.';
    }

    return fallback;
}

// ── Products ──────────────────────────────────────────────────
export const getProducts = () => api.get('/products');

// ── Newsletter ───────────────────────────────────────────────
export const subscribeNewsletter = (email) => api.post('/newsletter', { email });

// ── Orders ───────────────────────────────────────────────────
export const createOrder = (data) => api.post('/orders', data);
export const getMyOrders = () => api.get('/orders/my');
export const trackOrder = (orderId) => api.get(`/orders/track/${orderId}`);

// ── Reviews ──────────────────────────────────────────────────
// Avoid hammering rate-limited public endpoint in dev/StrictMode.
export const getReviews = () => api.get('/reviews', { retry: false });
export const submitReview = (data) => api.post('/reviews', data);

// ── Auth ─────────────────────────────────────────────────────
export const registerUser = (data) => api.post('/auth/register', data);
export const loginUser = (data) => api.post('/auth/login', data);
export const googleAuth = (credential) => api.post('/auth/google', { credential });
export const getMe = () => api.get('/auth/me');
export const updateProfile = (data) => api.put('/auth/profile', data);
export const forgotPassword = (email) => api.post('/auth/forgot-password', { email });
export const resetPassword = (token, password) => api.post('/auth/reset-password', { token, password });

// ── PayHere Payment ─────────────────────────────────────────
export const generatePayHereHash = (orderId) => api.post('/payment/hash', { orderId });
export const getPaymentStatus = (orderId) => api.get(`/payment/status/${orderId}`);

// ── Delivery ─────────────────────────────────────────────
export const checkDelivery = (data) => api.post('/delivery/check', data);
export const getDeliveryZones = () => api.get('/delivery/zones');

// ── Admin ────────────────────────────────────────────────────
export const getAdminStats = () => api.get('/admin/stats');
export const getAdminOrders = (params = {}) => api.get('/admin/orders', { params });
export const updateOrderStatus = (id, status) => api.put(`/admin/orders/${id}/status`, { status });
export const getAdminReviews = () => api.get('/admin/reviews');
export const adminApproveReview = (id) => api.put(`/admin/reviews/${id}/approve`);
export const adminDeleteReview = (id) => api.delete(`/admin/reviews/${id}`);

// ── Admin Product Management ────────────────────────────────
export const adminGetProducts = () => api.get('/admin/products');
export const adminCreateProduct = (data) => api.post('/admin/products', data);
export const adminUpdateProduct = (id, data) => api.put(`/admin/products/${id}`, data);
export const adminDeleteProduct = (id) => api.delete(`/admin/products/${id}`);
export const adminToggleProduct = (id) => api.patch(`/admin/products/${id}/toggle`);


export default api;
