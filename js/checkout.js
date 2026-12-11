const checkoutForm = document.getElementById('checkoutForm');

function renderCheckoutSummary() {
  const cart = getCart();
  const box = document.getElementById('checkoutSummary');
  if (!box) return;
  if (!cart.length) {
    box.innerHTML = '<p class="muted">Your basket is empty. <a href="products.html">Explore plants</a>.</p>';
    const b = checkoutForm?.querySelector('button[type="submit"]');
    if (b) b.disabled = true;
    return;
  }
  const total = cart.reduce((s, p) => s + Number(p.price) * Number(p.quantity), 0);
  box.innerHTML = cart.map(p => `<div class="summary-line"><span>${safe(p.name)} × ${p.quantity}</span><strong>${money(p.price * p.quantity)}</strong></div>`).join('') +
    `<div class="summary-line"><span>Delivery</span><strong>Complimentary</strong></div>
     <div class="summary-line summary-total"><span>Total</span><strong>${money(total)}</strong></div>`;
}

document.addEventListener('DOMContentLoaded', () => {
  if (!checkoutForm) return;
  if (!requireLogin()) return;
  renderCheckoutSummary();
  checkoutForm.addEventListener('submit', async e => {
    e.preventDefault();
    const message = document.getElementById('checkoutMessage');
    const cart = getCart();
    const button = checkoutForm.querySelector('button[type="submit"]');
    if (!cart.length) {
      message.textContent = 'Your basket is empty.';
      message.classList.add('error');
      return;
    }
    if (!checkoutForm.reportValidity()) return;
    button.disabled = true;
    button.textContent = 'Securing your order…';
    message.textContent = '';
    message.classList.remove('error');

    const method = document.querySelector('input[name="paymentMethod"]:checked')?.value || 'cash_on_delivery';
    const shippingAddress = document.getElementById('shippingAddress').value;

    try {
      const result = await api('/orders', {
        method: 'POST',
        body: JSON.stringify({
          shipping_address: shippingAddress,
          payment_method: method,
          items: cart.map(p => ({ product_id: Number(p.id), quantity: Number(p.quantity) }))
        })
      });
      localStorage.removeItem('shopCart');
      localStorage.setItem('lastShopOrder', JSON.stringify({
        order_id: result.order_id,
        total_amount: result.total_amount,
        payment_method: result.payment_method,
        payment_status: result.payment_status
      }));
      location.href = method === 'cash_on_delivery'
        ? `orders.html?placed=${encodeURIComponent(result.order_id)}`
        : 'payment.html';
    } catch (error) {
      if (error.offline) {
        const total = cart.reduce((s, p) => s + Number(p.price) * Number(p.quantity), 0);
        const orderId = Math.floor(1000 + Math.random() * 9000);
        const demoOrder = {
          order_id: orderId,
          order_date: new Date().toISOString(),
          order_status: method === 'cash_on_delivery' ? 'confirmed' : 'pending',
          payment_method: method,
          payment_status: 'pending',
          total_amount: total,
          shipping_address: shippingAddress,
          items: cart.map(p => ({
            product_id: p.id,
            product_name: p.name,
            quantity: p.quantity,
            unit_price: p.price,
            image_url: p.image
          }))
        };
        const existing = JSON.parse(localStorage.getItem('shubhsDemoOrders') || '[]');
        existing.unshift(demoOrder);
        localStorage.setItem('shubhsDemoOrders', JSON.stringify(existing));
        localStorage.removeItem('shopCart');
        localStorage.setItem('lastShopOrder', JSON.stringify({
          order_id: orderId,
          total_amount: total,
          payment_method: method,
          payment_status: 'pending'
        }));
        location.href = method === 'cash_on_delivery'
          ? `orders.html?placed=${encodeURIComponent(orderId)}`
          : 'payment.html';
        return;
      }
      message.textContent = error.message;
      message.classList.add('error');
      button.disabled = false;
      button.textContent = 'Place my order →';
    }
  });
});
