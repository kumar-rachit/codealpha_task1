// server/routes/productRoutes.js
const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  getCategories,
  createProduct,
} = require('../controllers/productController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/', getProducts);
router.get('/categories/all', getCategories);
router.get('/:id', getProductById);
router.post('/', protect, admin, createProduct);

module.exports = router;
