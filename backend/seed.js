// ==========================================
// SEED SCRIPT: Populate DB with products + admin user
// Run with: npm run seed
// ==========================================

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const dns = require('dns');
const Product = require('./models/Product');
const User = require('./models/User');

// Use reliable public DNS to prevent querySrv ECONNREFUSED on restricted networks
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {
  // fallback to system DNS if setting fails
}

// Load env vars
dotenv.config();

// Same product data as the frontend's products.js
const products = [
  {
    name: 'AeroPulse Wireless Headphones',
    category: 'Audio',
    price: 189.99,
    originalPrice: 249.99,
    rating: 4.8,
    reviewsCount: 142,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80',
    description: 'Active noise cancellation with 40-hour battery life and spatial audio support.',
    inStock: true,
    tag: 'Best Seller',
  },
  {
    name: 'Horizon Minimalist Smartwatch',
    category: 'Wearables',
    price: 229.00,
    originalPrice: 279.00,
    rating: 4.6,
    reviewsCount: 89,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80',
    description: 'AMOLED edge-to-edge display, health sensors, GPS tracking, and titanium casing.',
    inStock: true,
    tag: 'Trending',
  },
  {
    name: 'Mechanical RGB Studio Keyboard',
    category: 'Electronics',
    price: 119.50,
    originalPrice: 149.00,
    rating: 4.9,
    reviewsCount: 230,
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80',
    description: 'Hot-swappable tactile switches, gasket mount design, and customizable RGB backlight.',
    inStock: true,
    tag: 'Featured',
  },
  {
    name: 'ProGrade Mirrorless Camera 4K',
    category: 'Electronics',
    price: 899.00,
    originalPrice: 999.00,
    rating: 4.9,
    reviewsCount: 64,
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80',
    description: '24.2 MP full-frame sensor, cinematic 4K60p video, and ultra-fast autofocus tracking.',
    inStock: true,
    tag: 'Hot Deal',
  },
  {
    name: 'Nomad Canvas Commuter Backpack',
    category: 'Accessories',
    price: 79.99,
    originalPrice: 99.99,
    rating: 4.7,
    reviewsCount: 118,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80',
    description: 'Water-resistant waxed canvas with 16" laptop sleeve and hidden anti-theft pocket.',
    inStock: true,
    tag: 'Popular',
  },
  {
    name: 'Studio Master Ceramic Earbuds',
    category: 'Audio',
    price: 139.00,
    originalPrice: 169.00,
    rating: 4.5,
    reviewsCount: 95,
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80',
    description: 'High-fidelity dynamic drivers, IPX7 water resistance, and wireless charging case.',
    inStock: true,
  },
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding');

    // Clear existing data
    await Product.deleteMany({});
    await User.deleteMany({});
    console.log('Cleared existing products and users');

    // Insert products
    const createdProducts = await Product.insertMany(products);
    console.log(`Seeded ${createdProducts.length} products`);

    // Create admin user (password hashed by pre-save hook)
    const admin = await User.create({
      name: 'Admin',
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
      role: 'admin',
    });
    console.log(`Created admin user: ${admin.email}`);

    console.log('Seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
};

seedDB();
