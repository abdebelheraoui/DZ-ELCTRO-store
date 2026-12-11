// ==========================================
// CART CONTEXT: Cart & Favorites with AsyncStorage Persistence
// Mirrors the web Redux cartReducer logic
// ==========================================

import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CartContext = createContext(null);

const CART_STORAGE_KEY = 'dzelectro_mobile_cart';
const FAV_STORAGE_KEY = 'dzelectro_mobile_favorites';

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [favorites, setFavorites] = useState([]);

  // Load persisted cart and favorites on startup
  useEffect(() => {
    const loadSavedData = async () => {
      try {
        const [savedCart, savedFavs] = await Promise.all([
          AsyncStorage.getItem(CART_STORAGE_KEY),
          AsyncStorage.getItem(FAV_STORAGE_KEY),
        ]);
        if (savedCart) setCartItems(JSON.parse(savedCart));
        if (savedFavs) setFavorites(JSON.parse(savedFavs));
      } catch (err) {
        // Ignore storage read errors and start empty
      }
    };
    loadSavedData();
  }, []);

  const persistCart = async (nextCart) => {
    setCartItems(nextCart);
    try {
      await AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextCart));
    } catch (err) {
      // Ignore storage write errors
    }
  };

  const addToCart = (product, qty = 1) => {
    const productId = product._id || product.id;
    const existing = cartItems.find((item) => item.id === productId);

    let updated;
    if (existing) {
      updated = cartItems.map((item) =>
        item.id === productId
          ? { ...item, quantity: item.quantity + qty }
          : item
      );
    } else {
      updated = [...cartItems, { ...product, id: productId, quantity: qty }];
    }
    persistCart(updated);
  };

  const removeFromCart = (productId) => {
    const updated = cartItems.filter((item) => item.id !== productId);
    persistCart(updated);
  };

  const updateQuantity = (productId, amount) => {
    const updated = cartItems
      .map((item) => {
        if (item.id === productId) {
          const nextQty = item.quantity + amount;
          return nextQty > 0 ? { ...item, quantity: nextQty } : null;
        }
        return item;
      })
      .filter(Boolean);
    persistCart(updated);
  };

  const clearCart = () => {
    persistCart([]);
  };

  const toggleFavorite = async (productId) => {
    const exists = favorites.includes(productId);
    const updated = exists
      ? favorites.filter((id) => id !== productId)
      : [...favorites, productId];
    setFavorites(updated);
    try {
      await AsyncStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(updated));
    } catch (err) {
      // Ignore storage write errors
    }
  };

  // Price calculations matching web CartDrawer.jsx
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const tax = subtotal * 0.08;
  const shipping = subtotal > 100 || subtotal === 0 ? 0 : 9.99;
  const grandTotal = subtotal + tax + shipping;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        favorites,
        totalItems,
        subtotal,
        tax,
        shipping,
        grandTotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleFavorite,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return ctx;
};
