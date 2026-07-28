// client/js/cart.js
// Shopping cart page: list items, change quantity, remove, show summary

document.addEventListener('DOMContentLoaded', async () => {
  renderNavbar('cart');
  renderFooter();

  if (!requireAuth()) return;

  await loadCart();
});

async function loadCart() {
  const container = document.getElementById('cart-container');
  container.innerHTML = '<div class="loading-spinner"></div>';

  try {
    const cart = await apiRequest('/cart', { auth: true });
    renderCart(cart);
  } catch (error) {
    container.innerHTML = `<div class="empty-state"><p>${error.message}</p></div>`;
  }
}

function renderCart(cart) {
  const container = document.getElementById('cart-container');

  if (!cart.items || cart.items.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="emoji">🛒</div>
        <h3>Your cart is empty</h3>
        <p>Looks like you haven't added anything yet.</p>
        <a href="index.html" class="btn btn-primary mt-2">Start Shopping</a>
      </div>
    `;
    return;
  }

  const shipping = cart.totalPrice > 999 ? 0 : 49;
  const grandTotal = cart.totalPrice + shipping;

  container.innerHTML = `
    <div class="cart-layout">
      <div class="card">
        <h3 class="mb-2">Your Items (${cart.totalItems})</h3>
        <div id="cart-items-list">
          ${cart.items.map(renderCartItem).join('')}
        </div>
      </div>

      <div class="card">
        <h3 class="mb-2">Order Summary</h3>
        <div class="cart-summary-row">
          <span>Subtotal</span>
          <span>${formatPrice(cart.totalPrice)}</span>
        </div>
        <div class="cart-summary-row">
          <span>Shipping</span>
          <span>${shipping === 0 ? 'FREE' : formatPrice(shipping)}</span>
        </div>
        <div class="cart-summary-row total">
          <span>Total</span>
          <span>${formatPrice(grandTotal)}</span>
        </div>
        <a href="checkout.html" class="btn btn-accent btn-block mt-2">Proceed to Checkout</a>
        <a href="index.html" class="btn btn-outline btn-block mt-2">Continue Shopping</a>
      </div>
    </div>
  `;

  attachCartEvents();
}

function renderCartItem(item) {
  const product = item.product;
  const image = product.images?.[0] || 'https://via.placeholder.com/100x100?text=No+Image';

  return `
    <div class="cart-item" data-id="${product._id}">
      <div class="cart-item-img">
        <img src="${image}" alt="${product.name}" />
      </div>
      <div>
        <div class="cart-item-name">${product.name}</div>
        <div class="cart-item-price">${formatPrice(product.price)} each</div>
        <div class="qty-control mt-2" style="width:fit-content;">
          <button class="cart-qty-minus" type="button">−</button>
          <span>${item.quantity}</span>
          <button class="cart-qty-plus" type="button">+</button>
        </div>
      </div>
      <div class="cart-item-right">
        <strong>${formatPrice(item.subtotal)}</strong>
        <button class="cart-item-remove" type="button">🗑 Remove</button>
      </div>
    </div>
  `;
}

function attachCartEvents() {
  document.querySelectorAll('.cart-item').forEach((row) => {
    const productId = row.dataset.id;

    row.querySelector('.cart-qty-plus').addEventListener('click', () => {
      updateQuantity(productId, 1);
    });

    row.querySelector('.cart-qty-minus').addEventListener('click', () => {
      updateQuantity(productId, -1);
    });

    row.querySelector('.cart-item-remove').addEventListener('click', () => {
      removeItem(productId);
    });
  });
}

async function updateQuantity(productId, delta) {
  try {
    const cart = await apiRequest('/cart', { auth: true });
    const item = cart.items.find((i) => i.product._id === productId);
    if (!item) return;

    const newQty = item.quantity + delta;

    if (newQty < 1) {
      await removeItem(productId);
      return;
    }

    const updatedCart = await apiRequest(`/cart/${productId}`, {
      method: 'PUT',
      auth: true,
      body: { quantity: newQty },
    });
    renderCart(updatedCart);
    renderNavbar('cart');
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function removeItem(productId) {
  try {
    const updatedCart = await apiRequest(`/cart/${productId}`, {
      method: 'DELETE',
      auth: true,
    });
    showToast('Item removed from cart', 'success');
    renderCart(updatedCart);
    renderNavbar('cart');
  } catch (error) {
    showToast(error.message, 'error');
  }
}
