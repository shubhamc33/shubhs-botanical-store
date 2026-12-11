document.addEventListener('DOMContentLoaded', () => {
  if (!requireLogin()) return;
  const order = JSON.parse(localStorage.getItem('lastShopOrder') || 'null');
  const details = document.getElementById('paymentDetails');
  const message = document.getElementById('paymentMessage');
  if (!order) {
    details.innerHTML = '<p class="muted">No recent order found. <a href="products.html">Explore Shubh\'s greenhouse</a>.</p>';
    return;
  }
  const methods = { cash_on_delivery: 'Cash on Delivery', upi: 'UPI', card: 'Card' };
  details.innerHTML = `<div class="summary-line"><span>Order number</span><strong>#${order.order_id}</strong></div>
    <div class="summary-line"><span>Payment method</span><strong>${methods[order.payment_method] || safe(order.payment_method)}</strong></div>
    <div class="summary-line summary-total"><span>Amount</span><strong>${money(order.total_amount)}</strong></div>`;
  if (order.payment_method === 'cash_on_delivery') {
    message.textContent = 'Your order is confirmed. Pay when your plants arrive.';
  } else {
    message.textContent = 'Online UPI and Card gateways are pending merchant activation. Please use Cash on Delivery.';
  }
});
