// ==========================================
// AXIOS INSTANCE: Configured for the backend API
// ==========================================

import axios from 'axios';

// Create an axios instance with the backend URL from env vars
// Why: centralizes the base URL and auth header so every request uses them
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://backend-production-0e2df2d7.up.railway.app/api',
});

// --- REQUEST INTERCEPTOR ---
// Why: automatically attach the JWT token to every request
// so we don't have to add it manually each time
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
