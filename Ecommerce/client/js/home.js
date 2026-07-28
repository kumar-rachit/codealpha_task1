// client/js/home.js
// Home page logic: renders hero, fetches products with search/category/sort filters

let currentCategory = 'All';
let currentSort = '';

document.addEventListener('DOMContentLoaded', async () => {
  renderNavbar('home');
  renderFooter();

  const params = new URLSearchParams(window.location.search);
  const keywordFromUrl = params.get('keyword') || '';
  const searchInput = document.getElementById('nav-search-input');
  if (searchInput && keywordFromUrl) searchInput.value = keywordFromUrl;

  await loadCategories();
  await loadProducts({ keyword: keywordFromUrl });

  document.getElementById('sort-select')?.addEventListener('change', (e) => {
    currentSort = e.target.value;
    loadProducts({ keyword: getCurrentKeyword() });
  });
});

function getCurrentKeyword() {
  return document.getElementById('nav-search-input')?.value.trim() || '';
}

async function loadCategories() {
  const bar = document.getElementById('category-bar');
  if (!bar) return;

  try {
    const categories = await apiRequest('/products/categories/all');
    const allChip = `<button class="category-chip active" data-category="All">All Products</button>`;
    const chips = categories
      .map((cat) => `<button class="category-chip" data-category="${cat}">${cat}</button>`)
      .join('');
    bar.innerHTML = allChip + chips;

    bar.querySelectorAll('.category-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        bar.querySelectorAll('.category-chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        currentCategory = chip.dataset.category;
        loadProducts({ keyword: getCurrentKeyword() });
      });
    });
  } catch (error) {
    console.error('Failed to load categories', error);
  }
}

async function loadProducts({ keyword = '' } = {}) {
  const grid = document.getElementById('product-grid');
  const resultInfo = document.getElementById('result-info');
  if (!grid) return;

  grid.innerHTML = '<div class="loading-spinner"></div>';

  try {
    const query = new URLSearchParams();
    if (keyword) query.set('keyword', keyword);
    if (currentCategory && currentCategory !== 'All') query.set('category', currentCategory);
    if (currentSort) query.set('sort', currentSort);

    const data = await apiRequest(`/products?${query.toString()}`);

    if (resultInfo) {
      resultInfo.textContent = keyword
        ? `${data.count} result${data.count !== 1 ? 's' : ''} for "${keyword}"`
        : `${data.count} product${data.count !== 1 ? 's' : ''} available`;
    }

    if (data.products.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="emoji">🔎</div>
          <h3>No products found</h3>
          <p>Try a different search term or category.</p>
        </div>`;
      return;
    }

    grid.innerHTML = data.products.map(renderProductCard).join('');

    grid.querySelectorAll('.add-to-cart-btn').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        await quickAddToCart(btn.dataset.id, btn);
      });
    });
  } catch (error) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><p>${error.message}</p></div>`;
  }
}

function renderProductCard(product) {
  const stockLabel =
    product.stock === 0
      ? '<span class="product-stock stock-out">Out of stock</span>'
      : product.stock <= 5
      ? `<span class="product-stock stock-low">Only ${product.stock} left</span>`
      : '<span class="product-stock stock-in">In stock</span>';

  const image = product.images?.[0] || 'https://via.placeholder.com/400x400?text=No+Image';

  return `
    <a href="product.html?id=${product._id}" class="product-card">
      <div class="product-card-img">
        ${product.stock <= 5 && product.stock > 0 ? '<span class="product-badge">Low Stock</span>' : ''}
        <img src="${image}" alt="${product.name}" loading="lazy" />
      </div>
      <div class="product-card-body">
        <span class="product-category">${product.category}</span>
        <span class="product-name">${product.name}</span>
        <span class="product-rating"><span class="stars">${renderStars(product.rating)}</span> (${product.numReviews})</span>
        <div class="product-price-row">
          <span class="product-price">${formatPrice(product.price)}</span>
          ${stockLabel}
        </div>
      </div>
      <div class="product-card-actions">
        <button class="btn btn-primary btn-block btn-sm add-to-cart-btn" data-id="${product._id}" ${
          product.stock === 0 ? 'disabled' : ''
        }>
          ${product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </a>
  `;
}

async function quickAddToCart(productId, btn) {
  if (!Auth.isLoggedIn()) {
    showToast('Please login to add items to your cart', 'error');
    setTimeout(() => (window.location.href = 'login.html'), 800);
    return;
  }

  const originalText = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Adding...';

  try {
    await apiRequest('/cart', {
      method: 'POST',
      auth: true,
      body: { productId, quantity: 1 },
    });
    showToast('Added to cart!', 'success');
    renderNavbar('home'); // refresh cart badge
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = originalText;
  }
}
