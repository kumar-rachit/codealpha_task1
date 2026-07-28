// client/js/orders.js
// Order history page: lists all past orders for the logged-in user

document.addEventListener('DOMContentLoaded', async () => {
  renderNavbar('dashboard');
  renderFooter();

  if (!requireAuth()) return;

  const params = new URLSearchParams(window.location.search);
  const newOrderId = params.get('new');

  await loadOrders(newOrderId);
});

async function loadOrders(highlightOrderId) {
  const container = document.getElementById('orders-container');
  container.innerHTML = '<div class="loading-spinner"></div>';

  try {
    const orders = await apiRequest('/orders/myorders', { auth: true });

    if (orders.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="emoji">📦</div>
          <h3>No orders yet</h3>
          <p>When you place an order, it will show up here.</p>
          <a href="index.html" class="btn btn-primary mt-2">Start Shopping</a>
        </div>`;
      return;
    }

    container.innerHTML = orders.map((order) => renderOrderCard(order, highlightOrderId)).join('');
  } catch (error) {
    container.innerHTML = `<div class="empty-state"><p>${error.message}</p></div>`;
  }
}

function renderOrderCard(order, highlightOrderId) {
  const isNew = order.orderId === highlightOrderId;
  const date = new Date(order.createdAt).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return `
    <div class="order-card" style="${isNew ? 'border-color: var(--color-primary); box-shadow: var(--shadow-md);' : ''}">
      <div class="order-card-header">
        <div>
          <div style="font-weight:700;">Order #${order.orderId}</div>
          <div style="font-size:0.8rem; color: var(--color-muted);">Placed on ${date}</div>
        </div>
        <span class="order-status status-${order.status}">${order.status}</span>
      </div>

      ${order.items
        .map(
          (item) => `
        <div class="order-item-row">
          <img src="${item.image || 'https://via.placeholder.com/50'}" alt="${item.name}" />
          <span style="flex:1;">${item.name} × ${item.quantity}</span>
          <strong>${formatPrice(item.price * item.quantity)}</strong>
        </div>`
        )
        .join('')}

      <div class="cart-summary-row total mt-2">
        <span>Total (${order.paymentMethod})</span>
        <span>${formatPrice(order.totalPrice)}</span>
      </div>

      <div style="font-size:0.82rem; color: var(--color-muted); margin-top:8px;">
        📍 Shipping to: ${order.shippingDetails.address}, ${order.shippingDetails.city}, ${order.shippingDetails.state} - ${order.shippingDetails.zip}
      </div>
    </div>
  `;
}
