// client/js/utils.js
// Shared helpers used across every page: API calls, auth storage, toast
// notifications, currency formatting, and the dynamic navbar.

const API_BASE = '/api';

/* ---------------------------- Auth storage ---------------------------- */
const Auth = {
  getToken() {
    return localStorage.getItem('ca_token');
  },
  getUser() {
    const raw = localStorage.getItem('ca_user');
    return raw ? JSON.parse(raw) : null;
  },
  setSession(user, token) {
    localStorage.setItem('ca_token', token);
    localStorage.setItem('ca_user', JSON.stringify(user));
  },
  clearSession() {
    localStorage.removeItem('ca_token');
    localStorage.removeItem('ca_user');
  },
  isLoggedIn() {
    return !!this.getToken();
  },
};

/* ------------------------------ API layer ------------------------------ */
// Thin wrapper around fetch() that automatically attaches the JWT and
// parses JSON, throwing a readable error message on failure.
async function apiRequest(endpoint, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };

  if (auth) {
    const token = Auth.getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data;
  try {
    data = await res.json();
  } catch {
    data = {};
  }

  if (!res.ok) {
    const message = data.message || 'Something went wrong. Please try again.';
    const error = new Error(message);
    error.status = res.status;
    throw error;
  }

  return data;
}

/* ------------------------------ Formatting ------------------------------ */
function formatPrice(amount) {
  return `₹${Number(amount).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

function renderStars(rating) {
  const rounded = Math.round(rating || 0);
  return '★'.repeat(rounded) + '☆'.repeat(5 - rounded);
}

/* -------------------------------- Toasts -------------------------------- */
function showToast(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

/* -------------------------------- Navbar -------------------------------- */
// Injects the shared navigation bar into #navbar-placeholder on every page,
// and updates the cart badge count for logged-in users.
async function renderNavbar(activePage = '') {
  const placeholder = document.getElementById('navbar-placeholder');
  if (!placeholder) return;

  const user = Auth.getUser();
  const loggedIn = Auth.isLoggedIn();

  placeholder.innerHTML = `
    <nav class="navbar">
      <div class="container navbar-inner">
        <a href="index.html" class="brand">Shop<span>Sphere</span></a>

        <form class="nav-search" id="nav-search-form">
          <input type="text" id="nav-search-input" placeholder="Search for products, brands and more" />
          <button type="submit" aria-label="Search">🔍</button>
        </form>

        <button class="nav-toggle" id="nav-toggle" aria-label="Toggle menu">☰</button>

        <ul class="nav-links" id="nav-links">
          <li><a href="index.html" class="${activePage === 'home' ? 'active' : ''}">Home</a></li>
          <li style="position:relative;">
            <a href="cart.html" class="${activePage === 'cart' ? 'active' : ''}">
              🛒 Cart
              <span class="cart-badge" id="cart-badge" style="display:none;">0</span>
            </a>
          </li>
          ${
            loggedIn
              ? `<li><a href="dashboard.html" class="${activePage === 'dashboard' ? 'active' : ''}">👤 ${user?.name?.split(' ')[0] || 'Account'}</a></li>
                 <li><button class="nav-link-btn" id="logout-btn">Logout</button></li>`
              : `<li><a href="login.html" class="${activePage === 'login' ? 'active' : ''}">Login</a></li>
                 <li><a href="register.html" class="btn btn-accent btn-sm">Sign Up</a></li>`
          }
        </ul>
      </div>
    </nav>
  `;

  // Mobile menu toggle
  document.getElementById('nav-toggle')?.addEventListener('click', () => {
    document.getElementById('nav-links').classList.toggle('open');
  });

  // Search form submission -> redirect to home with keyword query param
  document.getElementById('nav-search-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const keyword = document.getElementById('nav-search-input').value.trim();
    window.location.href = `index.html${keyword ? `?keyword=${encodeURIComponent(keyword)}` : ''}`;
  });

  // Logout
  document.getElementById('logout-btn')?.addEventListener('click', () => {
    Auth.clearSession();
    showToast('You have been logged out', 'success');
    setTimeout(() => (window.location.href = 'index.html'), 600);
  });

  // Update cart badge
  if (loggedIn) {
    try {
      const cart = await apiRequest('/cart', { auth: true });
      const badge = document.getElementById('cart-badge');
      if (badge && cart.totalItems > 0) {
        badge.style.display = 'flex';
        badge.textContent = cart.totalItems;
      }
    } catch {
      // fail silently, badge just stays hidden
    }
  }
}

/* --------------------------- Route protection --------------------------- */
// Call at the top of any page that requires the user to be logged in.
function requireAuth() {
  if (!Auth.isLoggedIn()) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

// Injects the shared footer into #footer-placeholder
function renderFooter() {
  const placeholder = document.getElementById('footer-placeholder');
  if (!placeholder) return;
  placeholder.innerHTML = `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <a href="index.html" class="brand">Shop<span>Sphere</span></a>
            <p style="margin-top:12px; max-width:280px; font-size:0.85rem;">
              A premium shopping destination built for the CodeAlpha Internship —
              quality products, fast checkout, and a delightful experience.
            </p>
          </div>
          <div>
            <h4>Shop</h4>
            <ul>
              <li><a href="index.html">All Products</a></li>
              <li><a href="cart.html">My Cart</a></li>
              <li><a href="dashboard.html">My Account</a></li>
            </ul>
          </div>
          <div>
            <h4>Account</h4>
            <ul>
              <li><a href="orders.html">Order History</a></li>
              <li><a href="login.html">Login</a></li>
              <li><a href="register.html">Register</a></li>
            </ul>
          </div>
          <div>
            <h4>Support</h4>
            <ul>
              <li>Help Center</li>
              <li>Shipping Info</li>
              <li>Returns</li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          &copy; ${new Date().getFullYear()} ShopSphere — CodeAlpha Internship Project. All rights reserved.
        </div>
      </div>
    </footer>
  `;
}
