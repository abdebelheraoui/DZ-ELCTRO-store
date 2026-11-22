// ==========================================
// REDUX REDUCER: AUTH (user login state)
// ==========================================

import {
  AUTH_REQUEST,
  AUTH_SUCCESS,
  AUTH_FAILURE,
  LOGOUT,
} from '../actions/authActions';

// Try to load user from localStorage on app start
// Why: so the user stays logged in after refreshing the page
const loadUser = () => {
  try {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
};

const initialState = {
  user: loadUser(),
  loading: false,
  error: null,
};

export const authReducer = (state = initialState, action) => {
  switch (action.type) {
    case AUTH_REQUEST:
      return { ...state, loading: true, error: null };

    case AUTH_SUCCESS:
      return { ...state, loading: false, user: action.payload, error: null };

    case AUTH_FAILURE:
      return { ...state, loading: false, error: action.payload };

    case LOGOUT:
      return { ...state, user: null, loading: false, error: null };

    default:
      return state;
  }
};
