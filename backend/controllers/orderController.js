// ==========================================
// ORDER CONTROLLER: Create & Admin Management
// ==========================================

const Order = require('../models/Order');
const Product = require('../models/Product');

// POST /api/orders
// Public (guest or authenticated user): place a new order with name, phone & cart items
const createOrder = async (req, res) => {
  try {
    const { customerName, customerPhone, items } = req.body;

    if (!customerName || !customerName.trim()) {
      return res.status(400).json({ message: 'Customer name is required' });
    }
    if (!customerPhone || customerPhone.trim().length < 6) {
      return res.status(400).json({ message: 'Valid phone number is required' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }

    // Resolve each item from MongoDB so prices cannot be tampered with by the client
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const productId = item.productId || item.product || item._id || item.id;
      const quantity = Number(item.quantity);

      if (!productId || !Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({ message: 'Invalid order item or quantity' });
      }

      const product = await Product.findById(productId);
      if (!product) {
        return res.status(404).json({ message: 'One of the products in your cart no longer exists' });
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity,
        image: product.image,
      });

      subtotal += product.price * quantity;
    }

    const tax = Number((subtotal * 0.08).toFixed(2));
    const shipping = subtotal > 100 || subtotal === 0 ? 0 : 9.99;
    const total = Number((subtotal + tax + shipping).toFixed(2));

    const order = await Order.create({
      user: req.user ? req.user._id : null,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      items: orderItems,
      subtotal: Number(subtotal.toFixed(2)),
      shipping,
      tax,
      total,
    });

    res.status(201).json(order);
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ message: 'Invalid product ID in order' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /api/orders (Admin only)
// Return all customer orders sorted newest first
const getOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// PUT /api/orders/:id (Admin only)
// Update order status (pending -> confirmed -> delivered / cancelled)
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['pending', 'confirmed', 'delivered', 'cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ message: 'Invalid order ID' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// DELETE /api/orders/:id (Admin only)
// Delete an order
const deleteOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ message: 'Invalid order ID' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { createOrder, getOrders, updateOrderStatus, deleteOrder };
