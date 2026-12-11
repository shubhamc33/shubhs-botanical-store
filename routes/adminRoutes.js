const express = require('express');
const db = require('../config/db');
const { authRequired, adminRequired } = require('../middleware/auth');
const router = express.Router();
router.use(authRequired, adminRequired);

router.get('/dashboard', async (req, res) => {
  try {
    const [[products]] = await db.query('SELECT COUNT(*) AS total_products, COALESCE(SUM(stock),0) AS units_in_stock FROM products');
    const [[orders]] = await db.query("SELECT COUNT(*) AS total_orders, COALESCE(SUM(total_amount),0) AS total_sales FROM orders WHERE order_status <> 'cancelled'");
    const [[customers]] = await db.query("SELECT COUNT(*) AS total_customers FROM users WHERE role = 'customer'");
    res.json({ ...products, ...orders, ...customers });
  } catch (error) { res.status(500).json({ message: 'Unable to load dashboard.' }); }
});

router.get('/products', async (req, res) => {
  const [rows] = await db.query('SELECT p.product_id, p.product_name, p.description, p.price, p.stock, p.image_url, p.category_id, c.category_name FROM products p LEFT JOIN categories c ON c.category_id = p.category_id ORDER BY p.product_id DESC');
  res.json(rows);
});
router.post('/products', async (req, res) => {
  try {
    const { product_name, description = '', price, stock, image_url = '', category_id } = req.body;
    if (!String(product_name || '').trim() || Number(price) <= 0 || !Number.isInteger(Number(stock)) || Number(stock) < 0 || !Number.isInteger(Number(category_id))) return res.status(400).json({ message: 'Enter valid product details.' });
    const [result] = await db.execute('INSERT INTO products (category_id, product_name, description, price, stock, image_url) VALUES (?, ?, ?, ?, ?, ?)', [Number(category_id), String(product_name).trim(), description, Number(price), Number(stock), image_url]);
    res.status(201).json({ message: 'Product added.', product_id: result.insertId });
  } catch (error) { res.status(500).json({ message: 'Unable to add product. Check the selected category.' }); }
});
router.put('/products/:id', async (req, res) => {
  try {
    const { product_name, description = '', price, stock, image_url = '', category_id } = req.body;
    await db.execute('UPDATE products SET category_id=?, product_name=?, description=?, price=?, stock=?, image_url=? WHERE product_id=?', [Number(category_id), String(product_name).trim(), description, Number(price), Number(stock), image_url, req.params.id]);
    res.json({ message: 'Product updated.' });
  } catch (error) { res.status(500).json({ message: 'Unable to update product.' }); }
});
router.delete('/products/:id', async (req, res) => {
  try {
    await db.execute('DELETE FROM products WHERE product_id = ?', [req.params.id]);
    res.json({ message: 'Product deleted.' });
  } catch (error) { res.status(409).json({ message: 'This product may be part of an order and cannot be deleted.' }); }
});
router.get('/orders', async (req, res) => {
  try {
    const [rows] = await db.query(`SELECT o.order_id, o.total_amount, o.order_status, o.order_date, u.name, u.email, p.payment_method, p.payment_status FROM orders o JOIN users u ON u.user_id=o.user_id LEFT JOIN payments p ON p.order_id=o.order_id ORDER BY o.order_date DESC`);
    res.json(rows);
  } catch (error) { res.status(500).json({ message: 'Unable to load orders.' }); }
});
router.patch('/orders/:id', async (req, res) => {
  const allowed = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
  const status = String(req.body.status || '').toLowerCase();
  if (!allowed.includes(status)) return res.status(400).json({ message: 'Invalid order status.' });
  try {
    await db.execute('UPDATE orders SET order_status = ? WHERE order_id = ?', [status, req.params.id]);
    res.json({ message: 'Order status updated.' });
  } catch (error) { res.status(500).json({ message: 'Unable to update order.' }); }
});
router.get('/customers', async (req, res) => {
  const [rows] = await db.query("SELECT user_id, name, email, phone, created_at FROM users WHERE role='customer' ORDER BY created_at DESC");
  res.json(rows);
});
module.exports = router;
