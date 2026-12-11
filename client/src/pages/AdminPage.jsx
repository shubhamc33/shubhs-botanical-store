import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { api, money } from '../utils/api';

const EMPTY_PLANT = {
  product_name: '',
  botanical_name: '',
  category_id: '',
  price: '',
  stock: '',
  image_url: '',
  description: '',
  sunlight: '',
  watering: '',
  soil: '',
  humidity: '',
  difficulty: 'Easy',
  common_mistakes: '',
  seasonal_tips: '',
  gift_collections: '',
  space_categories: ''
};

export default function AdminPage() {
  const { user, refreshProducts, toast } = useStore();
  const [tab, setTab] = useState('overview');
  const [dashboard, setDashboard] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [prodSearch, setProdSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [form, setForm] = useState(EMPTY_PLANT);
  const [editingId, setEditingId] = useState(null);
  const [newCat, setNewCat] = useState('');

  const loadAll = async () => {
    try {
      const [d, p, c, o, cu] = await Promise.all([
        api('/admin/dashboard'),
        api('/admin/products'),
        api('/categories'),
        api('/admin/orders'),
        api('/admin/customers')
      ]);
      setDashboard(d);
      setProducts(p);
      setCategories(c);
      setOrders(o);
      setCustomers(cu);
      if (!form.category_id && c.length) {
        setForm((prev) => ({ ...prev, category_id: c[0].category_id }));
      }
    } catch (e) {
      toast(e.message);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') loadAll();
  }, [user]);

  if (!user || user.role !== 'admin') {
    return (
      <main className="page-shell">
        <div className="panel" style={{ maxWidth: 500, margin: 'auto', textAlign: 'center' }}>
          <h2>Administrator Access Required</h2>
          <p className="muted">Please sign in with an administrator account to access Shubh&apos;s Studio.</p>
          <Link className="primary-btn" to="/login?next=/admin">
            Sign in →
          </Link>
        </div>
      </main>
    );
  }

  const handleSavePlant = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api(`/admin/products/${editingId}`, { method: 'PUT', body: JSON.stringify(form) });
        toast('Plant updated.');
      } else {
        await api('/admin/products', { method: 'POST', body: JSON.stringify(form) });
        toast('Plant added.');
      }
      setForm({ ...EMPTY_PLANT, category_id: categories[0]?.category_id || '' });
      setEditingId(null);
      await loadAll();
      await refreshProducts();
    } catch (err) {
      toast(err.message);
    }
  };

  const handleDeletePlant = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await api(`/admin/products/${id}`, { method: 'DELETE' });
      toast('Plant deleted.');
      await loadAll();
      await refreshProducts();
    } catch (err) {
      toast(err.message);
    }
  };

  const handleOrderStatus = async (id, status) => {
    try {
      await api(`/admin/orders/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
      toast('Order status updated.');
      await loadAll();
    } catch (err) {
      toast(err.message);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCat.trim()) return;
    try {
      await api('/admin/categories', { method: 'POST', body: JSON.stringify({ category_name: newCat.trim() }) });
      setNewCat('');
      toast('Category added.');
      await loadAll();
      await refreshProducts();
    } catch (err) {
      toast(err.message);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await api(`/admin/categories/${id}`, { method: 'DELETE' });
      toast('Category deleted.');
      await loadAll();
      await refreshProducts();
    } catch (err) {
      toast(err.message);
    }
  };

  const filteredProducts = products.filter((p) =>
    `${p.product_name} ${p.botanical_name || ''} ${p.category_name || ''}`.toLowerCase().includes(prodSearch.toLowerCase())
  );

  const filteredOrders = orders.filter((o) =>
    `#${o.order_id} ${o.name} ${o.email} ${o.order_status}`.toLowerCase().includes(orderSearch.toLowerCase())
  );

  return (
    <main className="page-shell">
      <div className="eyebrow">Shubh&apos;s Botanical Studio</div>
      <h1 className="page-title">
        Admin <em>Dashboard.</em>
      </h1>

      <div className="category-pills">
        {['overview', 'products', 'categories', 'orders', 'customers'].map((t) => (
          <button key={t} className={`cat-pill ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'overview' && dashboard && (
        <div>
          <div className="stats-grid">
            <div className="stat-card"><span>Total Plants</span><strong>{dashboard.total_products}</strong></div>
            <div className="stat-card"><span>Total Stock Units</span><strong>{dashboard.units_in_stock}</strong></div>
            <div className="stat-card"><span>Total Orders</span><strong>{dashboard.total_orders}</strong></div>
            <div className="stat-card"><span>Total Sales</span><strong>{money(dashboard.total_sales)}</strong></div>
            <div className="stat-card"><span>Customers</span><strong>{dashboard.total_customers}</strong></div>
            <div className="stat-card"><span>Low Stock (≤5)</span><strong>{dashboard.low_stock_count}</strong></div>
            <div className="stat-card"><span>Out of Stock</span><strong>{dashboard.out_of_stock_count}</strong></div>
          </div>
          {dashboard.low_stock_products?.length > 0 && (
            <div className="panel" style={{ marginBottom: 16 }}>
              <h3>Low-Stock Alerts</h3>
              {dashboard.low_stock_products.map((p) => (
                <div key={p.product_id}>{p.product_name} — {p.stock} left</div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'products' && (
        <div style={{ display: 'grid', gap: 24 }}>
          <form className="panel" onSubmit={handleSavePlant}>
            <h2 style={{ font: '600 24px var(--serif)', marginTop: 0 }}>
              {editingId ? 'Edit Plant & Care Guide' : 'Add New Plant'}
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              <div><label>Plant Name</label><input required value={form.product_name} onChange={(e) => setForm({ ...form, product_name: e.target.value })} /></div>
              <div><label>Botanical Name</label><input value={form.botanical_name} onChange={(e) => setForm({ ...form, botanical_name: e.target.value })} /></div>
              <div>
                <label>Category</label>
                <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
                  {categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.category_name}</option>)}
                </select>
              </div>
              <div><label>Price (₹)</label><input type="number" required min="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
              <div><label>Stock</label><input type="number" required min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></div>
              <div><label>Image URL</label><input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} /></div>
              <div><label>Sunlight</label><input value={form.sunlight} onChange={(e) => setForm({ ...form, sunlight: e.target.value })} /></div>
              <div><label>Watering</label><input value={form.watering} onChange={(e) => setForm({ ...form, watering: e.target.value })} /></div>
              <div><label>Soil</label><input value={form.soil} onChange={(e) => setForm({ ...form, soil: e.target.value })} /></div>
              <div><label>Humidity</label><input value={form.humidity} onChange={(e) => setForm({ ...form, humidity: e.target.value })} /></div>
              <div><label>Difficulty</label><input value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })} /></div>
              <div><label>Gift Collections (comma-sep)</label><input value={form.gift_collections} onChange={(e) => setForm({ ...form, gift_collections: e.target.value })} /></div>
              <div><label>Shop by Space (comma-sep)</label><input value={form.space_categories} onChange={(e) => setForm({ ...form, space_categories: e.target.value })} /></div>
            </div>
            <label>Description</label>
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <label>Common Mistakes</label>
            <input value={form.common_mistakes} onChange={(e) => setForm({ ...form, common_mistakes: e.target.value })} />
            <label>Seasonal Tips</label>
            <input value={form.seasonal_tips} onChange={(e) => setForm({ ...form, seasonal_tips: e.target.value })} />
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="primary-btn" type="submit">{editingId ? 'Save Changes' : 'Add Plant'}</button>
              {editingId && (
                <button type="button" className="outline-btn" onClick={() => { setEditingId(null); setForm({ ...EMPTY_PLANT, category_id: categories[0]?.category_id || '' }); }}>
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="panel" style={{ overflowX: 'auto' }}>
            <input value={prodSearch} onChange={(e) => setProdSearch(e.target.value)} placeholder="Search plants…" style={{ maxWidth: 320 }} />
            <table className="admin-table">
              <thead><tr><th>Plant</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
              <tbody>
                {filteredProducts.map((p) => (
                  <tr key={p.product_id}>
                    <td><strong>{p.product_name}</strong><br /><small className="muted">{p.botanical_name}</small></td>
                    <td>{p.category_name}</td>
                    <td>{money(p.price)}</td>
                    <td>{p.stock}</td>
                    <td>
                      <button className="outline-btn" style={{ padding: '4px 12px', marginRight: 6 }} onClick={() => { setEditingId(p.product_id); setForm(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                        Edit
                      </button>
                      <button onClick={() => handleDeletePlant(p.product_id, p.product_name)} style={{ background: 'none', border: 'none', color: 'var(--burgundy)', fontWeight: 600 }}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'categories' && (
        <div className="panel">
          <form onSubmit={handleAddCategory} style={{ display: 'flex', gap: 10, maxWidth: 420, marginBottom: 20 }}>
            <input value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="New category name" style={{ margin: 0 }} />
            <button className="primary-btn" type="submit">Add</button>
          </form>
          <table className="admin-table">
            <thead><tr><th>ID</th><th>Category</th><th>Action</th></tr></thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.category_id}>
                  <td>{c.category_id}</td>
                  <td>{c.category_name}</td>
                  <td><button onClick={() => handleDeleteCategory(c.category_id)} style={{ background: 'none', border: 'none', color: 'var(--burgundy)', fontWeight: 600 }}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'orders' && (
        <div className="panel" style={{ overflowX: 'auto' }}>
          <input value={orderSearch} onChange={(e) => setOrderSearch(e.target.value)} placeholder="Search orders by #ID, customer, or status…" style={{ maxWidth: 340 }} />
          <table className="admin-table">
            <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead>
            <tbody>
              {filteredOrders.map((o) => (
                <tr key={o.order_id}>
                  <td>#{o.order_id}<br /><small className="muted">{new Date(o.order_date).toLocaleDateString('en-IN')}</small></td>
                  <td>{o.name}<br /><small className="muted">{o.email}</small></td>
                  <td>{money(o.total_amount)}</td>
                  <td>{o.payment_method}</td>
                  <td>
                    <select value={o.order_status} onChange={(e) => handleOrderStatus(o.order_id, e.target.value)} style={{ margin: 0 }}>
                      {['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'].map((s) => (
                        <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'customers' && (
        <div className="panel" style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th></tr></thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.user_id}>
                  <td>{c.name}</td>
                  <td>{c.email}</td>
                  <td>{c.phone || '—'}</td>
                  <td>{new Date(c.created_at).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
