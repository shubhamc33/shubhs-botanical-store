let adminProducts = [];
let adminCategories = [];
let adminOrders = [];

function showAdminTab(name) {
  document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
  document.getElementById(name + 'Section')?.classList.add('active');
  document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  if (name === 'products') loadAdminProducts();
  if (name === 'categories') loadAdminCategories();
  if (name === 'orders') loadAdminOrders();
  if (name === 'customers') loadAdminCustomers();
}

async function loadAdminDashboard() {
  const d = await api('/admin/dashboard');
  document.getElementById('adminProductCount').textContent = d.total_products;
  document.getElementById('adminStockCount').textContent = d.units_in_stock;
  document.getElementById('adminOrderCount').textContent = d.total_orders;
  document.getElementById('adminSales').textContent = money(d.total_sales);
  document.getElementById('adminCustomerCount').textContent = d.total_customers;
  document.getElementById('adminLowStockCount').textContent = d.low_stock_count ?? 0;
  document.getElementById('adminOutStockCount').textContent = d.out_of_stock_count ?? 0;

  const alertsBox = document.getElementById('stockAlertsBox');
  const alertsList = document.getElementById('stockAlertsList');
  const alerts = [
    ...(d.out_of_stock_products || []).map(p => `<div class="summary-line"><span><strong>OUT OF STOCK:</strong> ${safe(p.product_name)}</span><strong>0 left</strong></div>`),
    ...(d.low_stock_products || []).map(p => `<div class="summary-line"><span><strong>LOW STOCK:</strong> ${safe(p.product_name)}</span><strong>${p.stock} left</strong></div>`)
  ];
  alertsBox.hidden = alerts.length === 0;
  alertsList.innerHTML = alerts.join('');

  const orders = await api('/admin/orders');
  document.getElementById('recentOrders').innerHTML =
    orders.slice(0, 5).map(o => `<div class="summary-line"><span>Order ${safe(o.order_number || '#' + o.order_id)} · ${safe(o.name)}</span><strong>${money(o.total_amount)}</strong></div>`).join('') ||
    '<p class="muted">No orders yet.</p>';
}

function renderAdminProducts() {
  const q = (document.getElementById('adminProductSearch')?.value || '').toLowerCase().trim();
  const list = adminProducts.filter(p =>
    `${p.product_name} ${p.botanical_name || ''} ${p.category_name || ''}`.toLowerCase().includes(q)
  );
  document.getElementById('adminProductList').innerHTML = `
    <table class="admin-table">
      <thead><tr><th>Plant</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
      <tbody>
        ${list.map(p => `
          <tr>
            <td><strong>${safe(p.product_name)}</strong><br><small class="muted">${safe(p.botanical_name || '')}</small></td>
            <td>${safe(p.category_name)}</td>
            <td>${money(p.price)}</td>
            <td>${p.stock}</td>
            <td>
              <button class="outline-btn" onclick="startEditPlant(${p.product_id})">Edit</button>
              <button class="remove-link" onclick="deleteAdminProduct(${p.product_id})">Delete</button>
            </td>
          </tr>`).join('')}
      </tbody>
    </table>`;
}

async function loadAdminProducts() {
  adminProducts = await api('/admin/products');
  renderAdminProducts();
}

function startEditPlant(id) {
  const p = adminProducts.find(x => Number(x.product_id) === Number(id));
  if (!p) return;
  document.getElementById('editingProductId').value = p.product_id;
  document.getElementById('plantFormTitle').textContent = `Edit: ${p.product_name}`;
  document.getElementById('plantFormSubmit').textContent = 'Save changes';
  document.getElementById('plantFormCancel').hidden = false;

  document.getElementById('adminProductName').value = p.product_name || '';
  document.getElementById('adminProductBotanical').value = p.botanical_name || '';
  document.getElementById('adminProductCategory').value = p.category_id;
  document.getElementById('adminProductPrice').value = p.price;
  document.getElementById('adminProductStock').value = p.stock;
  document.getElementById('adminProductImage').value = p.image_url || '';
  document.getElementById('adminProductSunlight').value = p.sunlight || '';
  document.getElementById('adminProductWatering').value = p.watering || '';
  document.getElementById('adminProductSoil').value = p.soil || '';
  document.getElementById('adminProductHumidity').value = p.humidity || '';
  document.getElementById('adminProductDifficulty').value = p.difficulty || 'Easy';
  document.getElementById('adminProductGifts').value = p.gift_collections || '';
  document.getElementById('adminProductSpaces').value = p.space_categories || '';
  document.getElementById('adminProductDescription').value = p.description || '';
  document.getElementById('adminProductMistakes').value = p.common_mistakes || '';
  document.getElementById('adminProductSeasonal').value = p.seasonal_tips || '';
  document.getElementById('adminProductForm').scrollIntoView({ behavior: 'smooth' });
}

function resetPlantForm() {
  document.getElementById('adminProductForm').reset();
  document.getElementById('editingProductId').value = '';
  document.getElementById('plantFormTitle').textContent = 'Add a plant';
  document.getElementById('plantFormSubmit').textContent = 'Add plant';
  document.getElementById('plantFormCancel').hidden = true;
}

async function deleteAdminProduct(id) {
  if (!confirm('Delete this plant?')) return;
  try {
    await api(`/admin/products/${id}`, { method: 'DELETE' });
    toast('Product deleted.');
    await loadAdminProducts();
    await loadAdminDashboard();
  } catch (e) {
    toast(e.message);
  }
}

async function loadAdminCategories() {
  adminCategories = await api('/categories');
  document.getElementById('adminProductCategory').innerHTML = adminCategories
    .map(c => `<option value="${c.category_id}">${safe(c.category_name)}</option>`)
    .join('');
  document.getElementById('adminCategoriesList').innerHTML = `
    <table class="admin-table">
      <thead><tr><th>ID</th><th>Category</th><th>Action</th></tr></thead>
      <tbody>
        ${adminCategories.map(c => `
          <tr>
            <td>${c.category_id}</td>
            <td>${safe(c.category_name)}</td>
            <td><button class="remove-link" onclick="deleteAdminCategory(${c.category_id})">Delete</button></td>
          </tr>`).join('')}
      </tbody>
    </table>`;
}

async function deleteAdminCategory(id) {
  if (!confirm('Delete this category?')) return;
  try {
    await api(`/admin/categories/${id}`, { method: 'DELETE' });
    toast('Category deleted.');
    await loadAdminCategories();
  } catch (e) {
    toast(e.message);
  }
}

function renderAdminOrders() {
  const q = (document.getElementById('adminOrderSearch')?.value || '').toLowerCase().trim();
  const list = adminOrders.filter(o =>
    `${o.order_number || ''} #${o.order_id} ${o.name} ${o.email} ${o.order_status}`.toLowerCase().includes(q)
  );
  const statuses = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];
  document.getElementById('adminOrdersList').innerHTML = list.length
    ? `<table class="admin-table">
        <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead>
        <tbody>
          ${list.map(o => `
            <tr>
              <td>${safe(o.order_number || '#' + o.order_id)}<br><small>${new Date(o.order_date).toLocaleDateString('en-IN')}</small></td>
              <td>${safe(o.name)}<br><small>${safe(o.email)}</small></td>
              <td>${money(o.total_amount)}</td>
              <td>${safe(o.payment_method || '—')}<br>${safe(o.payment_status || 'pending')}</td>
              <td>
                <select onchange="updateOrderStatus(${o.order_id}, this.value)">
                  ${statuses.map(s => `<option value="${s}" ${s === o.order_status ? 'selected' : ''}>${s.replace(/_/g, ' ')}</option>`).join('')}
                </select>
              </td>
            </tr>`).join('')}
        </tbody>
      </table>`
    : '<p class="muted">No matching orders found.</p>';
}

async function loadAdminOrders() {
  adminOrders = await api('/admin/orders');
  renderAdminOrders();
}

async function updateOrderStatus(id, status) {
  try {
    await api(`/admin/orders/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
    toast('Order status updated.');
    await loadAdminOrders();
    await loadAdminDashboard();
  } catch (e) {
    toast(e.message);
  }
}

async function loadAdminCustomers() {
  const rows = await api('/admin/customers');
  document.getElementById('adminCustomersList').innerHTML = `
    <table class="admin-table">
      <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th></tr></thead>
      <tbody>
        ${rows.map(c => `<tr><td>${safe(c.name)}</td><td>${safe(c.email)}</td><td>${safe(c.phone || '—')}</td><td>${new Date(c.created_at).toLocaleDateString('en-IN')}</td></tr>`).join('')}
      </tbody>
    </table>`;
}

document.addEventListener('DOMContentLoaded', async () => {
  if (!token()) {
    location.href = 'login.html?next=admin.html';
    return;
  }
  try {
    const me = await api('/auth/me');
    if (me.role !== 'admin') {
      alert('Admin access only.');
      location.href = 'index.html';
      return;
    }
    await loadAdminCategories();
    document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => showAdminTab(b.dataset.tab)));
    document.getElementById('adminProductSearch')?.addEventListener('input', renderAdminProducts);
    document.getElementById('adminOrderSearch')?.addEventListener('input', renderAdminOrders);
    document.getElementById('plantFormCancel')?.addEventListener('click', resetPlantForm);
    await loadAdminDashboard();
  } catch (e) {
    alert(e.message);
    if (e.message.toLowerCase().includes('administrator')) location.href = 'index.html';
  }
});

document.getElementById('adminProductForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  const msg = document.getElementById('adminMessage');
  const editingId = document.getElementById('editingProductId').value;
  const payload = {
    product_name: document.getElementById('adminProductName').value,
    botanical_name: document.getElementById('adminProductBotanical').value,
    category_id: Number(document.getElementById('adminProductCategory').value),
    price: Number(document.getElementById('adminProductPrice').value),
    stock: Number(document.getElementById('adminProductStock').value),
    image_url: document.getElementById('adminProductImage').value,
    sunlight: document.getElementById('adminProductSunlight').value,
    watering: document.getElementById('adminProductWatering').value,
    soil: document.getElementById('adminProductSoil').value,
    humidity: document.getElementById('adminProductHumidity').value,
    difficulty: document.getElementById('adminProductDifficulty').value,
    gift_collections: document.getElementById('adminProductGifts').value,
    space_categories: document.getElementById('adminProductSpaces').value,
    description: document.getElementById('adminProductDescription').value,
    common_mistakes: document.getElementById('adminProductMistakes').value,
    seasonal_tips: document.getElementById('adminProductSeasonal').value
  };
  try {
    if (editingId) {
      await api(`/admin/products/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
      msg.textContent = 'Plant updated successfully.';
    } else {
      await api('/admin/products', { method: 'POST', body: JSON.stringify(payload) });
      msg.textContent = 'Plant added successfully.';
    }
    msg.classList.remove('error');
    resetPlantForm();
    await loadAdminProducts();
    await loadAdminDashboard();
  } catch (error) {
    msg.textContent = error.message;
    msg.classList.add('error');
  }
});

document.getElementById('adminCategoryForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  const name = document.getElementById('newCategoryName').value.trim();
  if (!name) return;
  try {
    await api('/admin/categories', { method: 'POST', body: JSON.stringify({ category_name: name }) });
    document.getElementById('newCategoryName').value = '';
    toast('Category added.');
    await loadAdminCategories();
  } catch (err) {
    toast(err.message);
  }
});
