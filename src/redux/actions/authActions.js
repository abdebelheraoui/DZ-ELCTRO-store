// ==========================================
// REDUX ACTIONS: AUTH (login, register, logout)
// ==========================================

import api from '../../api/axios';

// Action types
export const AUTH_REQUEST = 'AUTH_REQUEST';
export const AUTH_SUCCESS = 'AUTH_SUCCESS';
export const AUTH_FAILURE = 'AUTH_FAILURE';
export const LOGOUT = 'LOGOUT';

// Login action: send email + password to the API, get back a JWT token
export const login = (email, password) => {
  return async (dispatch) => {
    try {
      dispatch({ type: AUTH_REQUEST });

      const { data } = await api.post('/auth/login', { email, password });

      // Store token in localStorage so it persists across page refreshes
      // Why localStorage: the browser keeps it even after closing the tab
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));

      dispatch({ type: AUTH_SUCCESS, payload: data });
    } catch (error) {
      dispatch({
        type: AUTH_FAILURE,
        payload: error.response?.data?.message || 'Login failed',
      });
    }
  };
};

// Register action: create a new user account and log them in automatically
export const register = (name, email, password) => {
  return async (dispatch) => {
    try {
      dispatch({ type: AUTH_REQUEST });

      const { data } = await api.post('/auth/register', { name, email, password });

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));

      dispatch({ type: AUTH_SUCCESS, payload: data });
    } catch (error) {
      dispatch({
        type: AUTH_FAILURE,
        payload: error.response?.data?.message || 'Registration failed',
      });
    }
  };
};

// Logout: clear stored token and user data
export const logout = () => {
  return (dispatch) => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    dispatch({ type: LOGOUT });
  };
};
