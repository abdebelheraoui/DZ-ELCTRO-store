// ==========================================
// ADMIN: Product Form (Add / Edit)
// ==========================================

import React, { useState } from 'react';
import { X } from 'lucide-react';
import api from '../../api/axios';

export const AdminProductForm = ({ product, onClose, onSaved }) => {
  // If editing, pre-fill with existing values; otherwise empty
  const [form, setForm] = useState({
    name: product?.name || '',
    category: product?.category || '',
    price: product?.price || '',
    originalPrice: product?.originalPrice || '',
    rating: product?.rating || 0,
    reviewsCount: product?.reviewsCount || 0,
    image: product?.image || '',
    description: product?.description || '',
    inStock: product?.inStock !== undefined ? product.inStock : true,
    tag: product?.tag || '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isEditing = !!product;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Convert price fields to numbers
      const payload = {
        ...form,
        price: Number(form.price),
        originalPrice: form.originalPrice ? Number(form.originalPrice) : undefined,
        rating: Number(form.rating),
        reviewsCount: Number(form.reviewsCount),
      };

      if (isEditing) {
        await api.put(`/products/${product._id}`, payload);
      } else {
        await api.post('/products', payload);
      }
      onSaved(); // Refresh products list
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-backdrop" onClick={onClose}>
      <div className="auth-modal admin-form-modal" onClick={(e) => e.stopPropagation()}>
        <button className="auth-close-btn" onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>

        <h2 className="auth-title">{isEditing ? 'Edit Product' : 'Add Product'}</h2>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-field">
            <label>Name</label>
            <input name="name" value={form.name} onChange={handleChange} required />
          </div>
          <div className="auth-field">
            <label>Category</label>
            <input name="category" value={form.category} onChange={handleChange} required />
          </div>
          <div className="auth-field-row">
            <div className="auth-field">
              <label>Price</label>
              <input name="price" type="number" step="0.01" value={form.price} onChange={handleChange} required />
            </div>
            <div className="auth-field">
              <label>Original Price</label>
              <input name="originalPrice" type="number" step="0.01" value={form.originalPrice} onChange={handleChange} />
            </div>
          </div>
          <div className="auth-field">
            <label>Image URL</label>
            <input name="image" value={form.image} onChange={handleChange} required />
          </div>
          <div className="auth-field">
            <label>Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} required rows={3} />
          </div>
          <div className="auth-field">
            <label>Tag (optional)</label>
            <input name="tag" value={form.tag} onChange={handleChange} />
          </div>
          <div className="auth-field">
            <label>
              <input name="inStock" type="checkbox" checked={form.inStock} onChange={handleChange} />
              {' '}In Stock
            </label>
          </div>

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? 'Saving...' : isEditing ? 'Update Product' : 'Add Product'}
          </button>
        </form>
      </div>
    </div>
  );
};
