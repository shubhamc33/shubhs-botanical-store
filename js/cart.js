function renderCart() {
  const box = document.getElementById('cartItems');
  const summary = document.getElementById('cartSummary');
  if (!box || !summary) return;
  const cart = getCart();
  if (!cart.length) {
    box.innerHTML = `<div class="empty-state">
      <div class="empty-icon">✧</div>
      <h2>Your little green basket is empty.</h2>
      <p>There is a plant waiting to make your space feel more like home.</p>
      <a class="primary-btn" href="products.html">Explore Shubh's greenhouse</a>
    </div>`;
    summary.innerHTML = `<div class="summary-line"><span>Subtotal</span><strong>₹0</strong></div>
      <div class="summary-line summary-total"><span>Total</span><strong>₹0</strong></div>`;
    return;
  }
  box.innerHTML = cart.map((item, i) => {
    const image = plantImage({ id: item.id, image: item.image });
    return `<div class="cart-row">
      <img src="${safe(image)}" alt="${safe(item.name)}" onerror="this.onerror=null;this.src='${PLANT_IMAGES[i % PLANT_IMAGES.length]}'">
      <div class="cart-item-copy">
        <span class="product-category">${safe(item.category || 'LIVING PLANT')}</span>
        <h3>${safe(item.name)}</h3>
        ${item.botanical ? `<div class="botanical-latin">${safe(item.botanical)}</div>` : ''}
        <div class="muted">${money(item.price)} each</div>
        <div class="quantity-control">
          <button aria-label="Decrease quantity" onclick="changeCartQty(${i}, -1)">−</button>
          <strong>${item.quantity}</strong>
          <button aria-label="Increase quantity" onclick="changeCartQty(${i}, 1)">+</button>
          <button class="remove-link" onclick="removeCartItem(${i})">Remove</button>
        </div>
      </div>
      <strong class="cart-line-total">${money(item.price * item.quantity)}</strong>
    </div>`;
  }).join('');
  const total = cart.reduce((s, p) => s + Number(p.price) * Number(p.quantity), 0);
  summary.innerHTML = `<div class="summary-line"><span>Plants (${cart.reduce((s, p) => s + p.quantity, 0)})</span><strong>${money(total)}</strong></div>
    <div class="summary-line"><span>Delivery</span><strong>Complimentary</strong></div>
    <div class="summary-line summary-total"><span>Total</span><strong>${money(total)}</strong></div>`;
}

function changeCartQty(i, delta) {
  const cart = getCart();
  const item = cart[i];
  if (!item) return;
  const next = Number(item.quantity) + delta;
  if (next < 1) cart.splice(i, 1);
  else if (next > Number(item.stock || 99)) {
    toast('Maximum available stock reached.');
    return;
  } else item.quantity = next;
  saveCart(cart);
  renderCart();
}

function removeCartItem(i) {
  const cart = getCart();
  cart.splice(i, 1);
  saveCart(cart);
  renderCart();
}

document.addEventListener('DOMContentLoaded', renderCart);
