// server/seed/seedProducts.js
// Populates the database with dummy products.
// Can be run manually with `npm run seed`, and is also called automatically
// by server.js on startup if the products collection is empty.

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('../models/Product');

dotenv.config();

const dummyProducts = [
  {
    name: 'Wireless Bluetooth Headphones',
    description:
      'Over-ear wireless headphones with active noise cancellation, 30-hour battery life and deep bass sound.',
    price: 2499,
    category: 'Electronics',
    stock: 25,
    brand: 'SoundPro',
    rating: 4.5,
    numReviews: 128,
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=600&q=80',
    ],
  },
  {
    name: 'Smart Fitness Watch',
    description:
      'Track heart rate, sleep, and workouts with this water-resistant smart watch featuring a vivid AMOLED display.',
    price: 3299,
    category: 'Electronics',
    stock: 18,
    brand: 'FitTrack',
    rating: 4.3,
    numReviews: 89,
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80',
      'https://images.unsplash.com/photo-1516350706252-5b8b0f8b3c4a?w=600&q=80',
    ],
  },
  {
    name: 'Portable Bluetooth Speaker',
    description:
      'Compact speaker with 360-degree sound, IPX7 waterproofing, and 12-hour playback for outdoor adventures.',
    price: 1799,
    category: 'Electronics',
    stock: 32,
    brand: 'BoomBox',
    rating: 4.4,
    numReviews: 76,
    images: ['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80'],
  },
  {
    name: 'Men\'s Classic Denim Jacket',
    description:
      'A timeless denim jacket crafted from premium cotton, perfect for layering in any season.',
    price: 1899,
    category: 'Fashion',
    stock: 40,
    brand: 'UrbanThread',
    rating: 4.2,
    numReviews: 54,
    images: ['https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=600&q=80'],
  },
  {
    name: 'Women\'s Running Shoes',
    description:
      'Lightweight breathable running shoes with responsive cushioning for everyday training.',
    price: 2299,
    category: 'Fashion',
    stock: 35,
    brand: 'StrideFit',
    rating: 4.6,
    numReviews: 142,
    images: ['https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&q=80'],
  },
  {
    name: 'Leather Crossbody Bag',
    description:
      'Genuine leather crossbody bag with adjustable strap and multiple compartments for everyday essentials.',
    price: 2599,
    category: 'Fashion',
    stock: 20,
    brand: 'Luxora',
    rating: 4.1,
    numReviews: 33,
    images: ['https://images.unsplash.com/photo-1591561954557-26941169b49e?w=600&q=80'],
  },
  {
    name: 'Ceramic Coffee Mug Set',
    description:
      'Set of 4 handcrafted ceramic mugs, microwave and dishwasher safe, ideal for coffee or tea lovers.',
    price: 899,
    category: 'Home & Living',
    stock: 50,
    brand: 'HomeCraft',
    rating: 4.0,
    numReviews: 21,
    images: ['https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600&q=80'],
  },
  {
    name: 'Aromatic Scented Candle Set',
    description:
      'Set of 3 soy wax candles with lavender, vanilla, and sandalwood fragrances for a relaxing ambiance.',
    price: 749,
    category: 'Home & Living',
    stock: 45,
    brand: 'GlowScent',
    rating: 4.3,
    numReviews: 40,
    images: ['https://images.unsplash.com/photo-1602874801007-bd36c564ee52?w=600&q=80'],
  },
  {
    name: 'Modern Table Lamp',
    description:
      'Minimalist LED table lamp with adjustable brightness, perfect for study desks and bedside tables.',
    price: 1299,
    category: 'Home & Living',
    stock: 27,
    brand: 'LumeHome',
    rating: 4.4,
    numReviews: 18,
    images: ['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&q=80'],
  },
  {
    name: 'The Psychology of Money',
    description:
      'A bestselling book exploring the strange ways people think about money and how to make better financial decisions.',
    price: 399,
    category: 'Books',
    stock: 60,
    brand: 'HarperCollins',
    rating: 4.8,
    numReviews: 310,
    images: ['https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600&q=80'],
  },
  {
    name: 'Atomic Habits',
    description:
      'An easy and proven way to build good habits and break bad ones, by James Clear.',
    price: 449,
    category: 'Books',
    stock: 55,
    brand: 'Random House',
    rating: 4.9,
    numReviews: 512,
    images: ['https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&q=80'],
  },
  {
    name: 'Vitamin C Face Serum',
    description:
      'Brightening face serum with 20% Vitamin C to reduce dark spots and boost skin radiance.',
    price: 649,
    category: 'Beauty',
    stock: 38,
    brand: 'GlowLab',
    rating: 4.2,
    numReviews: 97,
    images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80'],
  },
  {
    name: 'Herbal Shampoo & Conditioner Set',
    description:
      'Sulfate-free herbal shampoo and conditioner set enriched with argan oil for smooth, healthy hair.',
    price: 599,
    category: 'Beauty',
    stock: 42,
    brand: 'NatureCare',
    rating: 4.0,
    numReviews: 65,
    images: ['https://images.unsplash.com/photo-1585232351009-aa87416fca90?w=600&q=80'],
  },
  {
    name: 'Yoga Mat with Carry Strap',
    description:
      'Non-slip 6mm thick yoga mat made from eco-friendly TPE material, includes a carry strap.',
    price: 999,
    category: 'Sports',
    stock: 30,
    brand: 'ZenFit',
    rating: 4.5,
    numReviews: 58,
    images: ['https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600&q=80'],
  },
  {
    name: 'Adjustable Dumbbell Set',
    description:
      'Space-saving adjustable dumbbell pair, 5-25 kg per dumbbell, ideal for home workouts.',
    price: 4499,
    category: 'Sports',
    stock: 15,
    brand: 'IronCore',
    rating: 4.6,
    numReviews: 44,
    images: ['https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&q=80'],
  },
  {
    name: 'Insulated Steel Water Bottle',
    description:
      '1-liter double-wall vacuum insulated bottle that keeps drinks cold for 24 hours or hot for 12 hours.',
    price: 549,
    category: 'Sports',
    stock: 65,
    brand: 'HydroFlow',
    rating: 4.4,
    numReviews: 103,
    images: ['https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80'],
  },
];

// Seeds the database. If `standalone` is true, this file was run directly
// via `npm run seed` and should manage its own DB connection lifecycle.
const seedProducts = async (standalone = false) => {
  try {
    if (standalone) {
      await mongoose.connect(process.env.MONGO_URI);
      console.log('MongoDB connected for seeding...');
    }

    const count = await Product.countDocuments();

    if (count > 0 && !standalone) {
      // Auto-seed on server start only if the collection is empty
      console.log(`Products already exist (${count}). Skipping auto-seed.`);
      return;
    }

    if (count > 0 && standalone) {
      await Product.deleteMany();
      console.log('Existing products removed.');
    }

    await Product.insertMany(dummyProducts);
    console.log(`${dummyProducts.length} dummy products inserted successfully!`);

    if (standalone) {
      process.exit(0);
    }
  } catch (error) {
    console.error('Error seeding products:', error.message);
    if (standalone) process.exit(1);
  }
};

// If this file is executed directly (`node server/seed/seedProducts.js` or `npm run seed`)
if (require.main === module) {
  seedProducts(true);
}

module.exports = seedProducts;
