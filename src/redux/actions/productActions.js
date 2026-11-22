// ==========================================
// REDUX ACTIONS: PRODUCTS (fetched from backend API)
// ==========================================

import api from '../../api/axios';

// Action types
export const FETCH_PRODUCTS_REQUEST = 'FETCH_PRODUCTS_REQUEST';
export const FETCH_PRODUCTS_SUCCESS = 'FETCH_PRODUCTS_SUCCESS';
export const FETCH_PRODUCTS_FAILURE = 'FETCH_PRODUCTS_FAILURE';

// Thunk-style action: fetch products from the API
// Why "thunk": Redux normally only handles plain objects.
// We use a function that dispatches multiple actions (request, success, failure)
// to handle async operations like API calls.
export const fetchProducts = (params = {}) => {
  return async (dispatch) => {
    try {
      // Tell Redux we're starting to load
      dispatch({ type: FETCH_PRODUCTS_REQUEST });

      // Build query string from search/category/sort params
      const query = new URLSearchParams();
      if (params.search) query.append('search', params.search);
      if (params.category && params.category !== 'All') query.append('category', params.category);
      if (params.sort && params.sort !== 'featured') query.append('sort', params.sort);

      const { data } = await api.get(`/products?${query.toString()}`);

      // Success: store the products in Redux state
      dispatch({ type: FETCH_PRODUCTS_SUCCESS, payload: data });
    } catch (error) {
      // Failure: store the error message
      dispatch({
        type: FETCH_PRODUCTS_FAILURE,
        payload: error.response?.data?.message || 'Failed to load products',
      });
    }
  };
};
