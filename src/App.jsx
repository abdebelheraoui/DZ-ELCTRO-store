// ==========================================
// MAIN APP COMPONENT
// TP4 React - Student Project (connected to backend)
// ==========================================

import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ProductList } from './components/product/ProductList';
import { ProductFilter } from './components/product/ProductFilter';
import { CartDrawer } from './components/cart/CartDrawer';
import { AuthModal } from './components/auth/AuthModal';
import { AdminProductForm } from './components/admin/AdminProductForm';
import { fetchProducts } from './redux/actions/productActions';
import { CATEGORIES } from './data/products';
import { AlertCircle, RefreshCw, Plus } from 'lucide-react';
import './App.css';

function App() {
  const dispatch = useDispatch();

  // Read product state from Redux (now from API, not local data)
  const { products, loading, error } = useSelector((state) => state.products);
  const { user } = useSelector((state) => state.auth);

  // Local UI states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAdminFormOpen, setIsAdminFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Fetch products from the backend API when filters change
  // Why useEffect: we want to call the API whenever search/category/sort changes
  useEffect(() => {
    dispatch(fetchProducts({
      search: searchQuery,
      category: selectedCategory,
      sort: sortBy,
    }));
  }, [dispatch, searchQuery, selectedCategory, sortBy]);

  // Close auth modal when login succeeds
  useEffect(() => {
    if (user) setIsAuthOpen(false);
  }, [user]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSortBy('featured');
  };

  // Retry loading products after an error
  const handleRetry = () => {
    dispatch(fetchProducts({
      search: searchQuery,
      category: selectedCategory,
      sort: sortBy,
    }));
  };

  // Admin: open form to add or edit a product
  const handleAddProduct = () => {
    setEditingProduct(null);
    setIsAdminFormOpen(true);
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setIsAdminFormOpen(true);
  };

  // After saving a product, refresh the list
  const handleProductSaved = () => {
    handleRetry();
  };

  const isAdmin = user && user.role === 'admin';

  return (
    <div className="app-layout">
      <Navbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        categories={CATEGORIES}
        onAuthClick={() => setIsAuthOpen(true)}
      />

      {/* Hero Promo Section */}
      <section className="hero-banner">
        <div className="hero-card">
          <span className="hero-pill">New Season 2026 Collection</span>
          <h1 className="hero-title">Discover Premium Tech & Modern Lifestyle Essentials</h1>
          <p className="hero-description">
            Experience handpicked aesthetics, cutting-edge audio gear, and everyday premium accessories with free express shipping.
          </p>
        </div>
      </section>

      {/* Main Catalog View */}
      <main className="catalog-main">
        <ProductFilter
          sortBy={sortBy}
          setSortBy={setSortBy}
          totalCount={products.length}
        />

        {/* Admin: Add Product button */}
        {isAdmin && (
          <div className="admin-toolbar">
            <button className="admin-add-btn" onClick={handleAddProduct}>
              <Plus size={18} /> Add Product
            </button>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="loading-state">
            <div className="loading-spinner" />
            <p>Loading products...</p>
          </div>
        )}

        {/* Error state with retry button */}
        {error && !loading && (
          <div className="error-state">
            <AlertCircle size={48} className="error-icon" />
            <h3>Something went wrong</h3>
            <p>{error}</p>
            <button className="retry-btn" onClick={handleRetry}>
              <RefreshCw size={16} /> Try Again
            </button>
          </div>
        )}

        {/* Product list (only show when not loading and no error) */}
        {!loading && !error && (
          <ProductList
            products={products}
            onResetFilters={handleResetFilters}
            isAdmin={isAdmin}
            onEditProduct={handleEditProduct}
            onProductDeleted={handleProductSaved}
          />
        )}
      </main>

      <CartDrawer />
      <Footer />

      {/* Auth modal (login/register) */}
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />

      {/* Admin product form (add/edit) */}
      {isAdminFormOpen && (
        <AdminProductForm
          product={editingProduct}
          onClose={() => setIsAdminFormOpen(false)}
          onSaved={handleProductSaved}
        />
      )}
    </div>
  );
}

export default App;
