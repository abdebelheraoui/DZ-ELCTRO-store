// ==========================================
// ROOT REDUCER (Combining Reducers)
// TP4 React - Student Project
// ==========================================

import { combineReducers } from 'redux';
import { cartReducer } from './cartReducer';
import { productReducer } from './productReducer';
import { authReducer } from './authReducer';

// Combine all slice reducers into a single root reducer
const rootReducer = combineReducers({
  cart: cartReducer,       // Cart and wishlist state accessible via state.cart
  products: productReducer, // Products from API accessible via state.products
  auth: authReducer,       // Auth state accessible via state.auth
});

export default rootReducer;
