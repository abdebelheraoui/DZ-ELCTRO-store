// ==========================================
// ORDER ROUTES
// ==========================================

const express = require('express');
const router = express.Router();
const {
  createOrder,
  getOrders,
  updateOrderStatus,
  deleteOrder,
} = require('../controllers/orderController');
const { protect, optionalProtect, adminOnly } = require('../middleware/auth');

// Public (or logged-in client): place an order
router.post('/', optionalProtect, createOrder);

// Admin-only routes: view & manage orders
router.get('/', protect, adminOnly, getOrders);
router.put('/:id', protect, adminOnly, updateOrderStatus);
router.delete('/:id', protect, adminOnly, deleteOrder);

module.exports = router;
