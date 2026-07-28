// server/controllers/cartController.js
// Handles the logged-in user's shopping cart (stored inside the User document)

const User = require('../models/User');
const Product = require('../models/Product');

// Helper to populate cart with product details and shape the response
const buildCartResponse = async (userId) => {
  const user = await User.findById(userId).populate('cart.product');

  // Filter out any cart items whose product was deleted
  const items = user.cart
    .filter((item) => item.product)
    .map((item) => ({
      product: item.product,
      quantity: item.quantity,
      subtotal: Number((item.product.price * item.quantity).toFixed(2)),
    }));

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = Number(items.reduce((sum, i) => sum + i.subtotal, 0).toFixed(2));

  return { items, totalItems, totalPrice };
};

// @desc    Get logged-in user's cart
// @route   GET /api/cart
// @access  Private
const getCart = async (req, res) => {
  try {
    const cart = await buildCartResponse(req.user._id);
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching cart', error: error.message });
  }
};

// @desc    Add a product to cart (or increase quantity if it already exists)
// @route   POST /api/cart
// @access  Private
const addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const qty = Number(quantity) || 1;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    if (product.stock < qty) {
      return res.status(400).json({ message: 'Not enough stock available' });
    }

    const user = await User.findById(req.user._id);
    const existingItem = user.cart.find((item) => item.product.toString() === productId);

    if (existingItem) {
      existingItem.quantity += qty;
    } else {
      user.cart.push({ product: productId, quantity: qty });
    }

    await user.save();
    const cart = await buildCartResponse(req.user._id);
    res.status(201).json(cart);
  } catch (error) {
    res.status(500).json({ message: 'Server error adding to cart', error: error.message });
  }
};

// @desc    Update quantity of a cart item (increase / decrease)
// @route   PUT /api/cart/:productId
// @access  Private
const updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    const { productId } = req.params;

    if (!quantity || quantity < 1) {
      return res.status(400).json({ message: 'Quantity must be at least 1' });
    }

    const user = await User.findById(req.user._id);
    const item = user.cart.find((i) => i.product.toString() === productId);

    if (!item) {
      return res.status(404).json({ message: 'Item not found in cart' });
    }

    item.quantity = quantity;
    await user.save();

    const cart = await buildCartResponse(req.user._id);
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: 'Server error updating cart', error: error.message });
  }
};

// @desc    Remove a product from cart
// @route   DELETE /api/cart/:productId
// @access  Private
const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;
    const user = await User.findById(req.user._id);

    user.cart = user.cart.filter((item) => item.product.toString() !== productId);
    await user.save();

    const cart = await buildCartResponse(req.user._id);
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: 'Server error removing item', error: error.message });
  }
};

// @desc    Clear the entire cart (used after placing an order)
// @route   DELETE /api/cart
// @access  Private
const clearCart = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.cart = [];
    await user.save();
    res.json({ items: [], totalItems: 0, totalPrice: 0 });
  } catch (error) {
    res.status(500).json({ message: 'Server error clearing cart', error: error.message });
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };
