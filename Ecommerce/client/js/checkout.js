// client/js/checkout.js
// Checkout page: shipping details form + order summary + place order

document.addEventListener('DOMContentLoaded', async () => {
  renderNavbar('');
  renderFooter();

  if (!requireAuth()) return;

  await loadOrderSummary();
  prefillShippingForm();

  document.getElementById('checkout-form').addEventListener('submit', placeOrder);
});

let cartSnapshot = null;

async function loadOrderSummary() {
  const summaryContainer = document.getElementById('order-summary');

  try {
    cartSnapshot = await apiRequest('/cart', { auth: true });

    if (!cartSnapshot.items || cartSnapshot.items.length === 0) {
      summaryContainer.innerHTML = `
        <div class="empty-state">
          <div class="emoji">🛒</div>
          <h3>Your cart is empty</h3>
          <p>Add some products before checking out.</p>
          <a href="index.html" class="btn btn-primary mt-2">Browse Products</a>
        </div>`;
      document.getElementById('checkout-form-wrapper').style.display = 'none';
      return;
    }

    const shipping = cartSnapshot.totalPrice > 999 ? 0 : 49;
    const grandTotal = cartSnapshot.totalPrice + shipping;

    summaryContainer.innerHTML = `
      <h3 class="mb-2">Order Summary</h3>
      ${cartSnapshot.items
        .map(
          (item) => `
        <div class="order-summary-item">
          <span>${item.product.name} × ${item.quantity}</span>
          <span>${formatPrice(item.subtotal)}</span>
        </div>`
        )
        .join('')}
      <div class="cart-summary-row">
        <span>Subtotal</span>
        <span>${formatPrice(cartSnapshot.totalPrice)}</span>
      </div>
      <div class="cart-summary-row">
        <span>Shipping</span>
        <span>${shipping === 0 ? 'FREE' : formatPrice(shipping)}</span>
      </div>
      <div class="cart-summary-row total">
        <span>Total</span>
        <span>${formatPrice(grandTotal)}</span>
      </div>
    `;
  } catch (error) {
    summaryContainer.innerHTML = `<p>${error.message}</p>`;
  }
}

function prefillShippingForm() {
  const user = Auth.getUser();
  if (user?.name) {
    document.getElementById('fullName').value = user.name;
  }
}

async function placeOrder(e) {
  e.preventDefault();

  const submitBtn = document.getElementById('place-order-btn');
  const msgBox = document.getElementById('checkout-message');

  const shippingDetails = {
    fullName: document.getElementById('fullName').value.trim(),
    address: document.getElementById('address').value.trim(),
    city: document.getElementById('city').value.trim(),
    state: document.getElementById('state').value.trim(),
    zip: document.getElementById('zip').value.trim(),
    phone: document.getElementById('phone').value.trim(),
  };

  const paymentMethod = document.getElementById('paymentMethod').value;

  submitBtn.disabled = true;
  submitBtn.textContent = 'Placing order...';

  try {
    const order = await apiRequest('/orders', {
      method: 'POST',
      auth: true,
      body: { shippingDetails, paymentMethod },
    });

    showToast('Order placed successfully!', 'success');

    // Redirect to order history with a highlight of the new order
    setTimeout(() => {
      window.location.href = `orders.html?new=${order.orderId}`;
    }, 700);
  } catch (error) {
    msgBox.textContent = error.message;
    msgBox.className = 'form-message error';
    submitBtn.disabled = false;
    submitBtn.textContent = 'Place Order';
  }
}
