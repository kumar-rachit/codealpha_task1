// server/controllers/orderController.js
// Handles order creation and order history

const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');

// Helper: generate a unique, human-readable order id
const generateOrderId = () => {
  const timestamp = Date.now();
  const random = Math.floor(100 + Math.random() * 900); // 3 digit random suffix
  return `ORD-${timestamp}-${random}`;
};

// @desc    Place a new order using the current items in the user's cart
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
  try {
    const { shippingDetails, paymentMethod } = req.body;

    if (
      !shippingDetails ||
      !shippingDetails.fullName ||
      !shippingDetails.address ||
      !shippingDetails.city ||
      !shippingDetails.state ||
      !shippingDetails.zip ||
      !shippingDetails.phone
    ) {
      return res.status(400).json({ message: 'Please provide complete shipping details' });
    }

    const user = await User.findById(req.user._id).populate('cart.product');

    if (!user.cart || user.cart.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }

    // Build order items snapshot & validate stock
    const orderItems = [];
    for (const item of user.cart) {
      const product = item.product;
      if (!product) continue;

      if (product.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for "${product.name}". Only ${product.stock} left.`,
        });
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0] || '',
        price: product.price,
        quantity: item.quantity,
      });
    }

    if (orderItems.length === 0) {
      return res.status(400).json({ message: 'No valid items to order' });
    }

    const itemsPrice = Number(
      orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0).toFixed(2)
    );
    const shippingPrice = itemsPrice > 999 ? 0 : 49; // free shipping over ₹999
    const totalPrice = Number((itemsPrice + shippingPrice).toFixed(2));

    const order = await Order.create({
      orderId: generateOrderId(),
      user: req.user._id,
      items: orderItems,
      shippingDetails,
      paymentMethod: paymentMethod || 'Cash on Delivery',
      itemsPrice,
      shippingPrice,
      totalPrice,
    });

    // Decrease stock for each ordered product
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
    }

    // Clear the user's cart after a successful order
    user.cart = [];
    await user.save();

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error placing order', error: error.message });
  }
};

// @desc    Get logged-in user's order history
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching orders', error: error.message });
  }
};

// @desc    Get a single order by its Mongo ID (must belong to the requester)
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Users may only view their own orders (unless they are admin)
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching order', error: error.message });
  }
};

module.exports = { createOrder, getMyOrders, getOrderById };
