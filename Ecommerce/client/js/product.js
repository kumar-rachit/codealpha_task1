// client/js/product.js
// Product details page: image gallery, quantity selector, add to cart

let currentProduct = null;
let selectedQty = 1;

document.addEventListener('DOMContentLoaded', async () => {
  renderNavbar('');
  renderFooter();

  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id');

  if (!productId) {
    window.location.href = 'index.html';
    return;
  }

  await loadProduct(productId);
});

async function loadProduct(id) {
  const container = document.getElementById('product-details');
  container.innerHTML = '<div class="loading-spinner"></div>';

  try {
    currentProduct = await apiRequest(`/products/${id}`);
    renderProduct(currentProduct);
  } catch (error) {
    container.innerHTML = `<div class="empty-state"><h3>Product not found</h3><p>${error.message}</p></div>`;
  }
}

function renderProduct(product) {
  const container = document.getElementById('product-details');
  const images = product.images?.length
    ? product.images
    : ['https://via.placeholder.com/600x600?text=No+Image'];

  const stockLabel =
    product.stock === 0
      ? '<span class="stock-out">Out of stock</span>'
      : product.stock <= 5
      ? `<span class="stock-low">Only ${product.stock} left in stock — order soon</span>`
      : `<span class="stock-in">In stock (${product.stock} available)</span>`;

  container.innerHTML = `
    <div class="pd-wrapper">
      <div>
        <div class="pd-gallery-main">
          <img id="main-image" src="${images[0]}" alt="${product.name}" />
        </div>
        <div class="pd-thumbs" id="pd-thumbs">
          ${images
            .map(
              (img, idx) => `
            <div class="pd-thumb ${idx === 0 ? 'active' : ''}" data-src="${img}">
              <img src="${img}" alt="${product.name} view ${idx + 1}" />
            </div>`
            )
            .join('')}
        </div>
      </div>

      <div>
        <span class="pd-category">${product.category} • ${product.brand}</span>
        <h1 class="pd-title">${product.name}</h1>
        <div class="pd-rating">
          <span class="stars" style="color: var(--color-accent);">${renderStars(product.rating)}</span>
          <span>${product.rating.toFixed(1)} (${product.numReviews} reviews)</span>
        </div>

        <div class="pd-price">${formatPrice(product.price)}</div>
        <div class="pd-stock">${stockLabel}</div>

        <p class="pd-desc">${product.description}</p>

        <div class="pd-qty-row">
          <span style="font-weight:600;">Quantity</span>
          <div class="qty-control">
            <button id="qty-minus" type="button">−</button>
            <span id="qty-value">1</span>
            <button id="qty-plus" type="button">+</button>
          </div>
        </div>

        <div class="pd-actions">
          <button id="add-to-cart-btn" class="btn btn-primary" ${product.stock === 0 ? 'disabled' : ''}>
            🛒 Add to Cart
          </button>
          <button id="buy-now-btn" class="btn btn-accent" ${product.stock === 0 ? 'disabled' : ''}>
            ⚡ Buy Now
          </button>
        </div>

        <div class="pd-meta">
          <span>✅ 7-day easy return policy</span>
          <span>🚚 Free shipping on orders above ₹999</span>
          <span>🔒 100% secure checkout</span>
        </div>
      </div>
    </div>
  `;

  // Thumbnail click -> swap main image
  document.querySelectorAll('.pd-thumb').forEach((thumb) => {
    thumb.addEventListener('click', () => {
      document.querySelectorAll('.pd-thumb').forEach((t) => t.classList.remove('active'));
      thumb.classList.add('active');
      document.getElementById('main-image').src = thumb.dataset.src;
    });
  });

  // Quantity controls
  document.getElementById('qty-minus').addEventListener('click', () => {
    if (selectedQty > 1) {
      selectedQty -= 1;
      document.getElementById('qty-value').textContent = selectedQty;
    }
  });

  document.getElementById('qty-plus').addEventListener('click', () => {
    if (selectedQty < product.stock) {
      selectedQty += 1;
      document.getElementById('qty-value').textContent = selectedQty;
    } else {
      showToast('Reached maximum available stock', 'error');
    }
  });

  document.getElementById('add-to-cart-btn').addEventListener('click', () => addToCart());
  document.getElementById('buy-now-btn').addEventListener('click', () => addToCart(true));
}

async function addToCart(redirectToCheckout = false) {
  if (!Auth.isLoggedIn()) {
    showToast('Please login to continue', 'error');
    setTimeout(() => (window.location.href = 'login.html'), 800);
    return;
  }

  try {
    await apiRequest('/cart', {
      method: 'POST',
      auth: true,
      body: { productId: currentProduct._id, quantity: selectedQty },
    });
    showToast('Added to cart!', 'success');
    renderNavbar('');

    if (redirectToCheckout) {
      setTimeout(() => (window.location.href = 'cart.html'), 500);
    }
  } catch (error) {
    showToast(error.message, 'error');
  }
}
