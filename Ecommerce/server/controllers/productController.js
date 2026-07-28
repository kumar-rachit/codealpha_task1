// server/controllers/productController.js
// Handles fetching and managing products

const Product = require('../models/Product');

// @desc    Get all products (supports search & category filter & sorting)
// @route   GET /api/products?keyword=&category=&sort=&page=&limit=
// @access  Public
const getProducts = async (req, res) => {
  try {
    const { keyword, category, sort, minPrice, maxPrice } = req.query;

    const filter = {};

    // Search by keyword across name / description / brand
    if (keyword) {
      filter.$or = [
        { name: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } },
        { brand: { $regex: keyword, $options: 'i' } },
      ];
    }

    // Category filter
    if (category && category !== 'All') {
      filter.category = category;
    }

    // Price range filter
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    // Sorting
    let sortOption = { createdAt: -1 }; // newest first by default
    if (sort === 'price_asc') sortOption = { price: 1 };
    if (sort === 'price_desc') sortOption = { price: -1 };
    if (sort === 'rating') sortOption = { rating: -1 };

    const products = await Product.find(filter).sort(sortOption);

    res.json({ count: products.length, products });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching products', error: error.message });
  }
};

// @desc    Get single product by id
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching product', error: error.message });
  }
};

// @desc    Get distinct list of categories
// @route   GET /api/products/categories/all
// @access  Public
const getCategories = async (req, res) => {
  try {
    const categories = await Product.distinct('category');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching categories', error: error.message });
  }
};

// @desc    Create a new product (admin only)
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res) => {
  try {
    const { name, description, price, category, stock, images, brand } = req.body;

    if (!name || !description || !price || !category) {
      return res.status(400).json({ message: 'Please fill all required product fields' });
    }

    const product = await Product.create({
      name,
      description,
      price,
      category,
      stock: stock || 0,
      images: images || [],
      brand: brand || 'Generic',
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: 'Server error creating product', error: error.message });
  }
};

module.exports = { getProducts, getProductById, getCategories, createProduct };
