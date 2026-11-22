// ==========================================
// PRODUCT CARD COMPONENT (with admin edit/delete)
// TP4 React - Student Project
// ==========================================

import React, { useState } from 'react';
import { Star, ShoppingCart, Heart, Check, Edit2, Trash2 } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { addToCart, toggleFavorite } from '../../redux/actions/cartActions';
import { formatCurrency } from '../../utils/formatters';
import api from '../../api/axios';

export const ProductCard = ({ product, isAdmin, onEdit, onDeleted }) => {
  const dispatch = useDispatch();
  const favorites = useSelector((state) => state.cart.favorites);
  const [isAddedRecently, setIsAddedRecently] = useState(false);

  // Use _id from MongoDB or fallback to id for compatibility
  const productId = product._id || product.id;
  const isFavorited = favorites.includes(productId);

  const discountPercent = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  const handleAddToCart = () => {
    dispatch(addToCart({ ...product, id: productId }));
    setIsAddedRecently(true);
    setTimeout(() => setIsAddedRecently(false), 1500);
  };

  const handleToggleFavorite = () => {
    dispatch(toggleFavorite(productId));
  };

  // Admin: delete a product
  const handleDelete = async () => {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    try {
      await api.delete(`/products/${product._id}`);
      onDeleted(); // Refresh list
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
  };

  return (
    <article className="product-card">
      <div className="product-media-container">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="product-image"
        />
        {product.tag && <span className="product-badge">{product.tag}</span>}
        {discountPercent && (
          <span className="product-discount-badge">-{discountPercent}%</span>
        )}
        <button
          className={`favorite-btn ${isFavorited ? 'active' : ''}`}
          onClick={handleToggleFavorite}
          aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart size={18} fill={isFavorited ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="product-info">
        <span className="product-category">{product.category}</span>
        <h3 className="product-title" title={product.name}>
          {product.name}
        </h3>

        <div className="product-rating">
          <Star size={14} className="star-icon" fill="currentColor" />
          <span className="rating-score">{product.rating}</span>
          <span className="rating-count">({product.reviewsCount})</span>
        </div>

        <p className="product-description">{product.description}</p>

        <div className="product-footer">
          <div className="price-container">
            <span className="current-price">{formatCurrency(product.price)}</span>
            {product.originalPrice && (
              <span className="original-price">{formatCurrency(product.originalPrice)}</span>
            )}
          </div>

          <button
            className={`add-to-cart-btn ${isAddedRecently ? 'added' : ''}`}
            onClick={handleAddToCart}
            disabled={!product.inStock}
          >
            {isAddedRecently ? (
              <><Check size={16} /> Added</>
            ) : (
              <><ShoppingCart size={16} /> Add</>
            )}
          </button>
        </div>

        {/* Admin controls: Edit and Delete buttons */}
        {isAdmin && (
          <div className="admin-controls">
            <button className="admin-edit-btn" onClick={() => onEdit(product)}>
              <Edit2 size={14} /> Edit
            </button>
            <button className="admin-delete-btn" onClick={handleDelete}>
              <Trash2 size={14} /> Delete
            </button>
          </div>
        )}
      </div>
    </article>
  );
};
