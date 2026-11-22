// ==========================================
// REDUX STORE CONFIGURATION
// TP4 React - Student Project
// ==========================================

import { legacy_createStore as createStore, applyMiddleware, compose } from 'redux';
import rootReducer from './reducers';

// --- CUSTOM THUNK MIDDLEWARE ---
// Why: Redux only handles plain action objects by default.
// A "thunk" lets us dispatch a FUNCTION instead of an object.
// That function can do async work (like API calls) and dispatch real actions.
// This is a simple version of the redux-thunk library (just 5 lines!).
const thunkMiddleware = (store) => (next) => (action) => {
  if (typeof action === 'function') {
    return action(store.dispatch, store.getState);
  }
  return next(action);
};

// Enable Redux DevTools extension in browser if available
const composeEnhancers =
  (typeof window !== 'undefined' && window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__) || compose;

// Create the central Redux store with thunk middleware
const store = createStore(
  rootReducer,
  composeEnhancers(applyMiddleware(thunkMiddleware))
);

export default store;
