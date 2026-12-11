// ==========================================
// AXIOS INSTANCE: Configured for Existing Backend API
// Reuses the Express + MongoDB backend from Labs 2-4
// ==========================================

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Default points to the live Railway backend so Expo Go works on any device.
// Override via EXPO_PUBLIC_API_URL in mobile/.env for local testing
// (e.g., http://10.0.2.2:5000/api for Android Emulator or http://<LAN_IP>:5000/api).
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  'https://backend-production-0e2df2d7.up.railway.app/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000, // 12s timeout so network errors fail clearly instead of hanging
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach stored JWT token to every outgoing request
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      // Proceed without token if AsyncStorage read fails
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Helper to convert Axios / network errors into clean user-facing messages
export const getErrorMessage = (error, fallback = 'Something went wrong') => {
  if (error.response) {
    // Server responded with a 4xx / 5xx status
    return error.response.data?.message || `Request failed (${error.response.status})`;
  }
  if (error.request) {
    // Request was sent but no response received (offline / timeout / server down)
    return 'Cannot reach the server. Check your internet connection and try again.';
  }
  return error.message || fallback;
};

export default api;
