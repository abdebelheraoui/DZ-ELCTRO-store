// ==========================================
// REDUX REDUCER: PRODUCTS (from API)
// ==========================================

import {
  FETCH_PRODUCTS_REQUEST,
  FETCH_PRODUCTS_SUCCESS,
  FETCH_PRODUCTS_FAILURE,
} from '../actions/productActions';

const initialState = {
  products: [],
  loading: false,
  error: null,
};

export const productReducer = (state = initialState, action) => {
  switch (action.type) {
    // Loading state: show spinner or skeleton
    case FETCH_PRODUCTS_REQUEST:
      return { ...state, loading: true, error: null };

    // Success: store the products array from the API
    case FETCH_PRODUCTS_SUCCESS:
      return { ...state, loading: false, products: action.payload, error: null };

    // Failure: store the error message for display
    case FETCH_PRODUCTS_FAILURE:
      return { ...state, loading: false, error: action.payload };

    default:
      return state;
  }
};
