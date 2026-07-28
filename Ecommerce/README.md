# 🛍️ ShopSphere — Simple E-Commerce Store

A full-stack e-commerce web application built for the **CodeAlpha Internship Program**.
It features user authentication, product browsing with search & filters, a shopping
cart, checkout flow, order history, and a user dashboard — all wrapped in a modern,
premium UI inspired by Amazon/Flipkart.

---

## 📖 Project Overview

ShopSphere is a MERN-style application (minus React — built with **vanilla
JavaScript** on the frontend) that demonstrates a complete e-commerce workflow:

- Users register and log in securely (JWT + bcrypt password hashing).
- They browse a catalog of products, search by keyword, and filter by category.
- Products can be added to a persistent (database-backed) shopping cart.
- Users check out with a shipping details form and place an order.
- Orders are saved to MongoDB with a unique, auto-generated Order ID.
- Users can view their order history and manage their profile from a dashboard.

The UI uses a deep indigo/violet gradient design system with glassmorphism
surfaces, gradient buttons, soft elevation shadows, and smooth hover animations —
fully responsive from desktop down to mobile.

---

## ✨ Features

### 1. User Authentication
- Register with name, email & password
- Login with JWT-based session tokens
- Passwords hashed with bcrypt (never stored in plain text)
- Logout (clears client-side session)
- Protected API routes using JWT middleware

### 2. Home Page
- Premium hero section with gradient background & glass cards
- Product listing pulled live from MongoDB
- Real-time search by product name / description / brand
- Category filter chips (Electronics, Fashion, Home & Living, Books, Beauty, Sports)
- Sort by newest, price, or rating
- Fully responsive product cards with stock badges

### 3. Product Details Page
- Image gallery with clickable thumbnails
- Full description, price, category, brand & stock level
- Quantity selector
- Add to Cart / Buy Now buttons

### 4. Shopping Cart
- Add / remove products
- Increase / decrease quantity
- Live subtotal per item & cart-wide total
- Free shipping threshold logic
- Cart persists in MongoDB (tied to the logged-in user)

### 5. Checkout
- Shipping details form (name, address, city, state, ZIP, phone)
- Payment method selector (COD / Card / UPI — simulated, no real payment gateway)
- Order summary with itemized pricing
- Place Order button creates a real order record

### 6. Order Processing
- Orders saved to MongoDB with a unique, human-readable Order ID
  (e.g. `ORD-1721600000000-482`)
- Product stock is decremented automatically after a successful order
- Cart is cleared after checkout
- Order History page lists all past orders with status badges

### 7. User Dashboard
- View & edit profile (name, phone, address)
- Quick links to My Orders and My Cart
- Logout

### Dummy Data
- 16 dummy products across 6 categories are automatically seeded into MongoDB
  the first time the server starts (or manually via `npm run seed`).

---

## 🗂️ Folder Structure

```
Ecommerce/
│
├── client/                     # Frontend (HTML5, CSS3, Vanilla JS)
│   ├── index.html              # Home page
│   ├── product.html            # Product details page
│   ├── cart.html                # Shopping cart page
│   ├── checkout.html           # Checkout page
│   ├── login.html              # Login page
│   ├── register.html           # Registration page
│   ├── dashboard.html          # User profile dashboard
│   ├── orders.html             # Order history page
│   ├── css/
│   │   └── style.css           # Global design system & responsive styles
│   └── js/
│       ├── utils.js            # API wrapper, auth storage, navbar, toasts
│       ├── auth.js             # Login / register logic
│       ├── home.js             # Product listing, search, filter
│       ├── product.js          # Product details logic
│       ├── cart.js             # Cart page logic
│       ├── checkout.js         # Checkout logic
│       ├── dashboard.js        # Profile management
│       └── orders.js           # Order history logic
│
├── server/                     # Backend (Node.js + Express.js)
│   ├── config/
│   │   └── db.js               # MongoDB connection (Mongoose)
│   ├── models/
│   │   ├── User.js             # User schema (auth + embedded cart)
│   │   ├── Product.js          # Product schema
│   │   └── Order.js            # Order schema
│   ├── controllers/
│   │   ├── authController.js   # Register / login / profile logic
│   │   ├── productController.js
│   │   ├── cartController.js
│   │   └── orderController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── cartRoutes.js
│   │   └── orderRoutes.js
│   ├── middleware/
│   │   └── authMiddleware.js   # JWT verification (protect / admin)
│   ├── seed/
│   │   └── seedProducts.js     # Dummy product seeder
│   ├── uploads/                # Reserved for future image uploads
│   └── server.js               # Express app entry point
│
├── public/                     # Reserved for shared static assets
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

## 🛠️ Technology Stack

| Layer          | Technology                              |
|----------------|------------------------------------------|
| Frontend       | HTML5, CSS3, Vanilla JavaScript          |
| Backend        | Node.js, Express.js                      |
| Database       | MongoDB with Mongoose ODM                |
| Authentication | JWT (jsonwebtoken) + bcrypt (bcryptjs)   |

---

## 🚀 Installation Steps

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher
- [MongoDB](https://www.mongodb.com/try/download/community) installed locally, **or** a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster

### 1. Clone / Extract the project
```bash
cd Ecommerce
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Copy the example env file and update the values:
```bash
cp .env.example .env
```

Edit `.env`:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/codealpha_ecommerce
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRE=7d
NODE_ENV=development
```

### 4. Start MongoDB
Make sure your local MongoDB service is running, **or** use an Atlas connection
string in `MONGO_URI` (see MongoDB Setup below).

### 5. (Optional) Seed dummy products manually
The server auto-seeds products on first run if the collection is empty, but you
can also trigger it manually:
```bash
npm run seed
```

### 6. Run the server
```bash
# Development (auto-restart with nodemon)
npm run dev

# Production
npm start
```

The app will be available at **http://localhost:5000**

---

## 🍃 MongoDB Setup

### Option A — Local MongoDB
1. Install MongoDB Community Edition for your OS.
2. Start the MongoDB service:
   - **Windows:** MongoDB usually runs as a service automatically after install.
   - **macOS:** `brew services start mongodb-community`
   - **Linux:** `sudo systemctl start mongod`
3. Use this connection string in `.env`:
   ```
   MONGO_URI=mongodb://127.0.0.1:27017/codealpha_ecommerce
   ```

### Option B — MongoDB Atlas (cloud, free tier)
1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register).
2. Create a database user and whitelist your IP address (or `0.0.0.0/0` for testing).
3. Click **Connect → Drivers** and copy the connection string.
4. Paste it into `.env`, replacing `<username>`, `<password>` and adding your database name:
   ```
   MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/codealpha_ecommerce
   ```

---

## 🔌 REST API Reference

| Method | Endpoint                        | Description                          | Auth Required |
|--------|----------------------------------|---------------------------------------|----------------|
| POST   | `/api/auth/register`             | Register a new user                   | No             |
| POST   | `/api/auth/login`                | Login and receive a JWT                | No             |
| GET    | `/api/auth/profile`              | Get logged-in user's profile           | Yes            |
| PUT    | `/api/auth/profile`              | Update profile info                    | Yes            |
| POST   | `/api/auth/logout`               | Logout                                 | Yes            |
| GET    | `/api/products`                  | List products (search/category/sort)   | No             |
| GET    | `/api/products/:id`               | Get single product details             | No             |
| GET    | `/api/products/categories/all`    | Get list of categories                 | No             |
| POST   | `/api/products`                  | Create a product (admin)               | Yes (admin)    |
| GET    | `/api/cart`                      | Get current user's cart                | Yes            |
| POST   | `/api/cart`                      | Add item to cart                       | Yes            |
| PUT    | `/api/cart/:productId`           | Update item quantity                   | Yes            |
| DELETE | `/api/cart/:productId`           | Remove item from cart                  | Yes            |
| DELETE | `/api/cart`                      | Clear entire cart                      | Yes            |
| POST   | `/api/orders`                    | Place an order from current cart       | Yes            |
| GET    | `/api/orders/myorders`           | Get logged-in user's order history      | Yes            |
| GET    | `/api/orders/:id`                | Get a single order by ID                | Yes            |

---

## 📸 Screenshots

> _Add screenshots of your running application here once deployed locally._

| Home Page | Product Details | Cart | Checkout |
|-----------|------------------|------|----------|
| `screenshots/home.png` | `screenshots/product.png` | `screenshots/cart.png` | `screenshots/checkout.png` |

---

## 🔮 Future Improvements

- Integrate a real payment gateway (Razorpay / Stripe) instead of simulated payment methods
- Admin dashboard for managing products, orders, and users
- Product image uploads (Multer + cloud storage like Cloudinary/S3)
- Product reviews & ratings submitted by users
- Wishlist / Save for later functionality
- Email notifications for order confirmation (Nodemailer)
- Pagination & infinite scroll for large product catalogs
- Unit & integration tests (Jest + Supertest)
- Docker Compose setup for one-command local development
- Convert frontend to a component framework (React/Vue) for larger scale

---

## 👨‍💻 Author

Built as part of the **CodeAlpha Web Development Internship**.

---

## 📄 License

This project is open source and available for educational purposes under the MIT License.
