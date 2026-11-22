// ==========================================
// PRODUCT ROUTES
// ==========================================

const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/auth');

// Public routes (anyone can browse products)
router.get('/', getProducts);
router.get('/:id', getProduct);

// Admin-only routes (need token + admin role)
router.post('/', protect, adminOnly, createProduct);
router.put('/:id', protect, adminOnly, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

module.exports = router;
