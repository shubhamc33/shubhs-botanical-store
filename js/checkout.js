const checkoutForm = document.getElementById('checkoutForm');

function generateClientOrderNumber() {
  const d = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  for (let i = 0; i < 6; i++) rand += chars[Math.floor(Math.random() * chars.length)];
  return `SHB-${d}-${rand}`;
}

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
  const giftWrap = document.getElementById('giftWrapCheckbox')?.checked;
  const subtotal = cart.reduce((s, p) => s + Number(p.price) * Number(p.quantity), 0);
  const total = subtotal + (giftWrap ? 149 : 0);
  box.innerHTML =
    cart.map(p => `<div class="summary-line"><span>${safe(p.name)} × ${p.quantity}</span><strong>${money(p.price * p.quantity)}</strong></div>`).join('') +
    (giftWrap ? `<div class="summary-line"><span>Botanical gift wrapping</span><strong>₹149</strong></div>` : '') +
    `<div class="summary-line"><span>Delivery</span><strong>Complimentary</strong></div>
     <div class="summary-line summary-total"><span>Total</span><strong>${money(total)}</strong></div>`;
}

document.addEventListener('DOMContentLoaded', () => {
  if (!checkoutForm) return;
  if (!requireLogin()) return;
  renderCheckoutSummary();
  document.getElementById('giftWrapCheckbox')?.addEventListener('change', () => {
    const wrapRow = document.getElementById('giftMessageRow');
    if (wrapRow) wrapRow.hidden = !document.getElementById('giftWrapCheckbox').checked;
    renderCheckoutSummary();
  });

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

    const method = document.querySelector('input[name="paymentMethod"]:checked')?.value || 'cash_on_delivery';
    if (method !== 'cash_on_delivery') {
      message.textContent = 'Online UPI and Card gateways are pending merchant activation. Please select Cash on Delivery.';
      message.classList.add('error');
      return;
    }

    button.disabled = true;
    button.textContent = 'Securing your order…';
    message.textContent = '';
    message.classList.remove('error');

    const shippingAddress = document.getElementById('shippingAddress').value.trim();
    const giftWrap = Boolean(document.getElementById('giftWrapCheckbox')?.checked);
    const giftMessage = String(document.getElementById('giftMessageInput')?.value || '').trim();

    try {
      const result = await api('/orders', {
        method: 'POST',
        body: JSON.stringify({
          shipping_address: shippingAddress,
          payment_method: method,
          gift_wrap: giftWrap,
          gift_message: giftMessage,
          items: cart.map(p => ({ product_id: Number(p.id), quantity: Number(p.quantity) }))
        })
      });
      const orderRef = result.order_number || String(result.order_id);
      localStorage.removeItem('shopCart');
      localStorage.setItem('lastShopOrder', JSON.stringify({
        order_id: result.order_id,
        order_number: orderRef,
        total_amount: result.total_amount,
        payment_method: result.payment_method,
        payment_status: result.payment_status
      }));
      location.href = `orders.html?placed=${encodeURIComponent(orderRef)}`;
    } catch (error) {
      if (error.offline) {
        const subtotal = cart.reduce((s, p) => s + Number(p.price) * Number(p.quantity), 0);
        const total = subtotal + (giftWrap ? 149 : 0);
        const orderNumber = generateClientOrderNumber();
        const orderId = Math.floor(1000 + Math.random() * 9000);
        const localOrder = {
          order_id: orderId,
          order_number: orderNumber,
          order_date: new Date().toISOString(),
          order_status: 'confirmed',
          payment_method: method,
          payment_status: 'pending',
          total_amount: total,
          shipping_address: shippingAddress,
          gift_wrap: giftWrap ? 1 : 0,
          gift_message: giftMessage || null,
          items: cart.map(p => ({
            product_id: p.id,
            product_name: p.name,
            quantity: p.quantity,
            unit_price: p.price,
            image_url: p.image
          }))
        };
        const existing = JSON.parse(localStorage.getItem('shubhsOrders') || localStorage.getItem('shubhsDemoOrders') || '[]');
        existing.unshift(localOrder);
        localStorage.setItem('shubhsOrders', JSON.stringify(existing));
        localStorage.removeItem('shopCart');
        localStorage.setItem('lastShopOrder', JSON.stringify({
          order_id: orderId,
          order_number: orderNumber,
          total_amount: total,
          payment_method: method,
          payment_status: 'pending'
        }));
        location.href = `orders.html?placed=${encodeURIComponent(orderNumber)}`;
        return;
      }
      message.textContent = error.message;
      message.classList.add('error');
      button.disabled = false;
      button.textContent = 'Place my order →';
    }
  });
});
