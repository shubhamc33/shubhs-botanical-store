document.addEventListener('DOMContentLoaded', () => {
  if (!requireLogin()) return;
  const order = JSON.parse(localStorage.getItem('lastShopOrder') || 'null');
  const details = document.getElementById('paymentDetails');
  const button = document.getElementById('demoPayButton');
  const message = document.getElementById('paymentMessage');
  if (!order) {
    details.innerHTML = '<p class="muted">No recent order found. <a href="products.html">Explore Shubh\'s greenhouse</a>.</p>';
    button.hidden = true;
    return;
  }
  const methods = { cash_on_delivery: 'Cash on Delivery', upi: 'UPI (demo)', card: 'Card (demo)' };
  details.innerHTML = `<div class="summary-line"><span>Order number</span><strong>#${order.order_id}</strong></div>
    <div class="summary-line"><span>Payment method</span><strong>${methods[order.payment_method] || safe(order.payment_method)}</strong></div>
    <div class="summary-line summary-total"><span>Amount</span><strong>${money(order.total_amount)}</strong></div>`;
  if (order.payment_method === 'cash_on_delivery') {
    button.hidden = true;
    message.textContent = 'Your order is confirmed. Pay when your plants arrive.';
  }
  button.addEventListener('click', async () => {
    button.disabled = true;
    button.textContent = 'Processing demo…';
    try {
      const result = await api(`/payments/${order.order_id}/demo-complete`, {
        method: 'POST',
        body: JSON.stringify({})
      });
      order.payment_status = 'completed';
      localStorage.setItem('lastShopOrder', JSON.stringify(order));
      message.textContent = result.message;
      button.textContent = 'Demo payment successful ✓';
    } catch (error) {
      if (error.offline) {
        order.payment_status = 'completed';
        localStorage.setItem('lastShopOrder', JSON.stringify(order));
        const orders = JSON.parse(localStorage.getItem('shubhsDemoOrders') || '[]');
        const found = orders.find(o => Number(o.order_id) === Number(order.order_id));
        if (found) {
          found.payment_status = 'completed';
          found.order_status = 'confirmed';
          localStorage.setItem('shubhsDemoOrders', JSON.stringify(orders));
        }
        message.textContent = 'Demo payment marked as completed. Your plants are being prepared.';
        button.textContent = 'Demo payment successful ✓';
        return;
      }
      message.textContent = error.message;
      message.classList.add('error');
      button.disabled = false;
      button.textContent = 'Try demo payment again';
    }
  });
});
