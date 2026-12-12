document.addEventListener('DOMContentLoaded', async () => {
  const box = document.getElementById('ordersList');
  if (!box || !requireLogin()) return;
  const placed = new URLSearchParams(location.search).get('placed');
  if (placed) toast(`Order ${placed} is confirmed. Thank you!`);

  const banner = placed
    ? `<div class="panel" style="margin-bottom:22px;border:1.5px solid var(--forest);background:var(--sage-light)">
        <div class="eyebrow">Order Confirmed</div>
        <h2 style="font:600 28px/1.15 var(--serif);margin:6px 0;color:var(--forest)">Thank you! Order ${safe(placed)} is confirmed.</h2>
        <p class="muted" style="margin:0">Your living plants are being prepared for cushioned botanical delivery. Track your order status below.</p>
      </div>`
    : '';

  let orders = [];
  try {
    orders = await api('/orders/mine');
  } catch (error) {
    if (error.offline) {
      orders = JSON.parse(localStorage.getItem('shubhsOrders') || localStorage.getItem('shubhsDemoOrders') || '[]');
    } else {
      box.innerHTML = banner + `<p class="form-message error">${safe(error.message)}</p>`;
      return;
    }
  }

  if (!orders.length) {
    box.innerHTML = banner + `<div class="empty-state">
      <div class="empty-icon">✧</div>
      <h2>Your story with plants starts here.</h2>
      <p>Your first botanical delivery from Shubh's is only a few clicks away.</p>
      <a class="primary-btn" href="products.html">Explore the collection</a>
    </div>`;
    return;
  }

  const STAGES = [
    { key: 'pending', label: 'Order placed' },
    { key: 'confirmed', label: 'Order confirmed' },
    { key: 'processing', label: 'Processing' },
    { key: 'shipped', label: 'Shipped' },
    { key: 'out_for_delivery', label: 'Out for delivery' },
    { key: 'delivered', label: 'Delivered' }
  ];

  box.innerHTML = banner + orders.map(o => {
    const orderLabel = o.order_number || `#${o.order_id}`;
    const idx = STAGES.findIndex(s => s.key === o.order_status);
    const tracking = o.order_status === 'cancelled'
      ? '<p class="form-message error">This order was cancelled.</p>'
      : `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:6px;margin:12px 0">${STAGES.map((s, i) => `<div style="text-align:center;padding:6px 4px;border-radius:8px;font-size:11px;font-weight:600;background:${i < idx ? 'var(--forest)' : i === idx ? 'var(--gold)' : 'var(--sage-light)'};color:${i < idx ? '#fff' : 'var(--ink)'}">${s.label}</div>`).join('')}</div>`;
    return `<article class="order-card">
      <div class="order-top">
        <div>
          <span class="product-category">SHUBH'S ORDER</span>
          <h3>Order ${safe(orderLabel)}</h3>
          <div class="muted">${new Date(o.order_date).toLocaleString('en-IN')}</div>
        </div>
        <div>
          <span class="status ${safe(o.order_status)}">${safe(String(o.order_status || '').replace(/_/g, ' '))}</span>
          <span class="status ${safe(o.payment_status)}">${safe(o.payment_status || 'pending')}</span>
        </div>
      </div>
      ${tracking}
      ${(o.items || []).map((i, index) => `<div class="order-product">
        <img src="${safe(plantImage({ id: i.product_id, image: i.image_url }))}" alt="${safe(i.product_name)}" onerror="this.onerror=null;this.src='${PLANT_IMAGES[index % PLANT_IMAGES.length]}'">
        <div>
          <strong>${safe(i.product_name)}</strong>
          <div class="muted">${i.quantity} × ${money(i.unit_price)}</div>
        </div>
      </div>`).join('')}
      <div class="summary-line summary-total">
        <span>Order total</span>
        <strong>${money(o.total_amount)}</strong>
      </div>
      <div class="muted">Deliver to: ${safe(o.shipping_address)}${o.gift_wrap ? ' · 🎁 Botanical Gift Wrap' : ''}</div>
      ${o.payment_method === 'cash_on_delivery' ? '<p class="delivery-note">♡ Pay by cash when your plants arrive.</p>' : ''}
    </article>`;
  }).join('');
});
