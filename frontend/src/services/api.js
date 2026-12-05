import axios from 'axios';
import { getToken, clearSession } from '../utils/authStorage';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Attach the JWT to every request when the user is logged in
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const AUTH_ENDPOINTS = [
  '/auth/login',
  '/auth/register',
  '/auth/forgot-password',
  '/auth/reset-password',
];

// Normalize error messages
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthRequest = AUTH_ENDPOINTS.some((endpoint) => url.includes(endpoint));

    // An expired/invalid session on a protected request: send the user to login
    if (status === 401 && !isAuthRequest) {
      clearSession();
      if (typeof window !== 'undefined' && !['/login', '/signup'].includes(window.location.pathname)) {
        window.location.assign('/login');
      }
    }

    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      (error.request ? 'Unable to reach the server. Please check your connection.' : error.message) ||
      'An unexpected error occurred';

    const details = error.response?.data?.details || null;
    const normalized = new Error(message);
    normalized.status = error.response?.status;
    normalized.details = details;
    normalized.original = error;
    return Promise.reject(normalized);
  }
);

export default api;
