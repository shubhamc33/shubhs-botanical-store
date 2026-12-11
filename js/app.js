const API_BASE = '/api';
const money = value => '₹' + Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const token = () => localStorage.getItem('shopzoneToken');
const currentUser = () => { try { return JSON.parse(localStorage.getItem('shopzoneUser') || 'null'); } catch { return null; } };
const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const PLANT_IMAGES = [
  'images/plants/monstera-deliciosa.jpg',
  'images/plants/fiddle-leaf-fig.jpg',
  'images/plants/snake-plant.jpg',
  'images/plants/echeveria-elegans.jpg',
  'images/plants/peace-lily.jpg',
  'images/plants/zz-plant.jpg',
  'images/plants/jade-plant.jpg',
  'images/plants/string-of-pearls.jpg',
  'images/plants/golden-pothos.jpg',
  'images/plants/aloe-vera.jpg',
  'images/plants/calathea-orbifolia.jpg',
  'images/plants/variegated-rubber-plant.jpg'
];

function plantImage(product) {
  const raw = String(product?.image_url ?? product?.image ?? '').trim();
  if (raw && !/placehold\.co|via\.placeholder|unsplash\.com/i.test(raw)) return raw;
  const id = Number(product?.product_id ?? product?.id ?? 1);
  return PLANT_IMAGES[Math.abs(id - 1) % PLANT_IMAGES.length];
}

async function api(path, options = {}) {
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token() ? { Authorization: `Bearer ${token()}` } : {}),
    ...(options.headers || {})
  };
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch {
    const err = new Error('Store API unavailable');
    err.offline = true;
    throw err;
  }
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const err = new Error('Store API unavailable');
    err.offline = true;
    throw err;
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status}).`);
  return data;
}

function setSession(data) {
  localStorage.setItem('shopzoneToken', data.token);
  localStorage.setItem('shopzoneUser', JSON.stringify(data.user));
}

function logout() {
  localStorage.removeItem('shopzoneToken');
  localStorage.removeItem('shopzoneUser');
  location.href = 'index.html';
}

function toast(message) {
  let el = document.querySelector('.toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = message;
  clearTimeout(window.shopzoneToastTimer);
  window.shopzoneToastTimer = setTimeout(() => el.remove(), 2900);
}

function updateHeader() {
  const user = currentUser();
  document.querySelectorAll('[data-account-link]').forEach(a => {
    a.textContent = user ? `Hello, ${user.name.split(' ')[0]}` : 'My account';
    a.href = user ? (user.role === 'admin' ? 'admin.html' : 'orders.html') : 'login.html';
  });
  document.querySelectorAll('[data-admin-link]').forEach(a => {
    a.hidden = user?.role !== 'admin';
  });
  document.querySelectorAll('[data-logout]').forEach(a => {
    a.hidden = !user;
  });
  const count = getCart().reduce((s, i) => s + Number(i.quantity || 0), 0);
  document.querySelectorAll('[data-cart-count]').forEach(el => {
    if (el.textContent !== String(count)) {
      el.textContent = count;
      el.classList.remove('count-pop');
      void el.offsetWidth;
      el.classList.add('count-pop');
    }
  });
}

function getCart() {
  try {
    const value = JSON.parse(localStorage.getItem('shopCart') || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem('shopCart', JSON.stringify(cart));
  updateHeader();
}

function addToCart(product) {
  const cart = getCart();
  const id = Number(product.product_id ?? product.id);
  const existing = cart.find(item => Number(item.id) === id);
  if (existing) {
    if (existing.quantity >= Number(product.stock ?? existing.stock ?? 99)) {
      return toast('That is all the available stock.');
    }
    existing.quantity += 1;
  } else {
    cart.push({
      id,
      name: product.product_name ?? product.name,
      botanical: product.botanical_name ?? '',
      category: product.category_name ?? 'Living Plant',
      price: Number(product.price),
      image: plantImage(product),
      quantity: 1,
      stock: Number(product.stock ?? 99)
    });
  }
  saveCart(cart);
  toast(`${product.product_name ?? product.name} added to your basket`);
}

function requireLogin() {
  if (!token()) {
    location.href = 'login.html?next=' + encodeURIComponent(location.pathname.split('/').pop() || 'checkout.html');
    return false;
  }
  return true;
}

function initHeader() {
  updateHeader();
  document.querySelectorAll('[data-menu-toggle]').forEach(btn =>
    btn.addEventListener('click', () => document.querySelector('.nav-links')?.classList.toggle('open'))
  );
  document.querySelectorAll('[data-logout]').forEach(btn =>
    btn.addEventListener('click', e => { e.preventDefault(); logout(); })
  );
  document.querySelectorAll('[data-year]').forEach(el => {
    el.textContent = new Date().getFullYear();
  });

  const header = document.querySelector('.site-header');
  let progress = document.querySelector('.scroll-progress');
  if (!progress) {
    progress = document.createElement('div');
    progress.className = 'scroll-progress';
    document.body.prepend(progress);
  }
  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    progress.style.width = height > 0 ? `${Math.min(100, (scrollTop / height) * 100)}%` : '0%';
    header?.classList.toggle('scrolled', scrollTop > 18);
  }, { passive: true });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      }),
      { threshold: 0.08 }
    );
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  }
});
