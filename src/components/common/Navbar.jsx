// ==========================================
// NAVBAR COMPONENT (with auth controls)
// TP4 React - Student Project
// ==========================================

import React from 'react';
import { ShoppingBag, Heart, Search, Sparkles, User, LogOut } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { openCart } from '../../redux/actions/cartActions';
import { logout } from '../../redux/actions/authActions';

export const Navbar = ({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  categories,
  onAuthClick,
}) => {
  const dispatch = useDispatch();

  const cartItems = useSelector((state) => state.cart.cartItems);
  const favorites = useSelector((state) => state.cart.favorites);
  const { user } = useSelector((state) => state.auth);

  const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0);

  const handleOpenCart = () => {
    dispatch(openCart());
  };

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <header className="navbar-wrapper">
      <div className="navbar-container">
        {/* Brand / Logo */}
        <div className="navbar-brand">
          <div className="brand-logo-icon">
            <Sparkles size={20} className="brand-icon-svg" />
          </div>
          <span className="brand-name">
            DZELECTRO<span className="brand-accent">Store</span>
          </span>
        </div>

        {/* Search Input */}
        <div className="navbar-search">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search products, brands, accessories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          {searchQuery && (
            <button
              className="search-clear-btn"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        {/* Action icons */}
        <div className="navbar-actions">
          {/* Wishlist */}
          <div className="wishlist-btn" title="Saved favorites">
            <Heart size={20} />
            {favorites.length > 0 && (
              <span className="action-badge">{favorites.length}</span>
            )}
          </div>

          {/* Cart */}
          <button className="cart-toggle-btn" onClick={handleOpenCart} aria-label="View Cart">
            <ShoppingBag size={20} />
            <span className="cart-text">Cart</span>
            {totalItems > 0 && (
              <span className="cart-badge">{totalItems}</span>
            )}
          </button>

          {/* Auth: show user info or login button */}
          {user ? (
            <div className="user-menu">
              <span className="user-greeting">
                <User size={16} /> {user.name}
                {user.role === 'admin' && <span className="admin-badge">Admin</span>}
              </span>
              <button className="logout-btn" onClick={handleLogout} title="Logout">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button className="auth-btn" onClick={onAuthClick}>
              <User size={18} /> Sign In
            </button>
          )}
        </div>
      </div>

      {/* Category Navigation Bar */}
      <nav className="category-bar">
        <div className="category-scroll">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`category-pill ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </nav>
    </header>
  );
};
