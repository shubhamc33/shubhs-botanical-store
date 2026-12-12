const express = require('express');
const crypto = require('crypto');
const db = require('../config/db');
const { authRequired } = require('../middleware/auth');
const router = express.Router();

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `SHB-${datePart}-${randPart}`;
}

router.post('/', authRequired, async (req, res) => {
  const address = String(req.body.shipping_address || '').trim();
  const method = String(req.body.payment_method || '');
  const items = Array.isArray(req.body.items) ? req.body.items : [];
  const giftWrap = Boolean(req.body.gift_wrap);
  const giftMessage = String(req.body.gift_message || '').trim().slice(0, 255) || null;

  if (address.length < 10) {
    return res.status(400).json({ message: 'Please enter a complete shipping address (at least 10 characters).' });
  }
  if (!['cash_on_delivery', 'upi', 'card'].includes(method)) {
    return res.status(400).json({ message: 'Select a valid payment method.' });
  }
  if (method !== 'cash_on_delivery') {
    return res.status(400).json({
      message: 'Online UPI and Card gateways are not yet activated for this store. Please select Cash on Delivery.'
    });
  }
  if (!items.length || items.length > 50) {
    return res.status(400).json({ message: 'Your basket is empty or contains too many items.' });
  }

  let connection;
  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    let total = 0;
    const verifiedItems = [];
    for (const item of items) {
      const id = Number(item.product_id);
      const quantity = Number(item.quantity);
      if (!Number.isSafeInteger(id) || id < 1 || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99) {
        throw new Error('A basket item has an invalid product or quantity. Please refresh your basket.');
      }
      const [rows] = await connection.execute(
        'SELECT product_id, product_name, price, stock FROM products WHERE product_id = ? FOR UPDATE',
        [id]
      );
      if (!rows.length) {
        throw new Error('A plant in your basket is no longer available. Remove it and try again.');
      }
      const product = rows[0];
      if (Number(product.stock) < quantity) {
        throw new Error(`Only ${product.stock} item(s) of ${product.product_name} are available. Please update your basket.`);
      }
      const unitPrice = Number(product.price);
      total += unitPrice * quantity;
      verifiedItems.push({ ...product, quantity, unitPrice });
    }

    if (giftWrap) {
      total += 149;
    }

    const orderStatus = 'confirmed';
    const orderNumber = generateOrderNumber();
    const [orderResult] = await connection.execute(
      'INSERT INTO orders (order_number, user_id, total_amount, shipping_address, order_status, gift_wrap, gift_message) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [orderNumber, req.user.id, total.toFixed(2), address, orderStatus, giftWrap ? 1 : 0, giftMessage]
    );
    const orderId = orderResult.insertId;

    for (const item of verifiedItems) {
      await connection.execute(
        'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.unitPrice.toFixed(2)]
      );
      await connection.execute(
        'UPDATE products SET stock = stock - ? WHERE product_id = ?',
        [item.quantity, item.product_id]
      );
    }

    await connection.execute(
      'INSERT INTO payments (order_id, payment_method, amount, payment_status, transaction_id) VALUES (?, ?, ?, ?, ?)',
      [orderId, method, total.toFixed(2), 'pending', null]
    );

    await connection.commit();
    res.status(201).json({
      message: 'Your Cash on Delivery order is confirmed.',
      order_id: orderId,
      order_number: orderNumber,
      total_amount: Number(total.toFixed(2)),
      payment_method: method,
      payment_status: 'pending',
      order_status: orderStatus,
      gift_wrap: giftWrap
    });
  } catch (error) {
    if (connection) {
      try { await connection.rollback(); } catch {}
    }
    console.error('Order placement failed:', error.code || '', error.message);
    const clientMessage = process.env.NODE_ENV === 'production'
      ? 'We could not place your order. Please try again or contact the store.'
      : (error.sqlMessage || error.message || 'Unable to place order.');
    const status = error.code && error.code.startsWith('ER_') ? 500 : 400;
    res.status(status).json({ message: clientMessage });
  } finally {
    if (connection) connection.release();
  }
});

router.get('/mine', authRequired, async (req, res) => {
  try {
    const [orders] = await db.execute(
      `SELECT o.order_id, o.order_number, o.total_amount, o.shipping_address, o.order_status, o.order_date,
              o.gift_wrap, o.gift_message, p.payment_method, p.payment_status
       FROM orders o
       LEFT JOIN payments p ON p.order_id = o.order_id
       WHERE o.user_id = ?
       ORDER BY o.order_date DESC`,
      [req.user.id]
    );
    for (const order of orders) {
      const [items] = await db.execute(
        `SELECT oi.product_id, pr.product_name, pr.botanical_name, pr.image_url, oi.quantity, oi.unit_price
         FROM order_items oi
         JOIN products pr ON pr.product_id = oi.product_id
         WHERE oi.order_id = ?`,
        [order.order_id]
      );
      order.items = items;
    }
    res.json(orders);
  } catch (error) {
    console.error('Order history failed:', error.message);
    res.status(500).json({ message: 'Unable to load orders.' });
  }
});

module.exports = router;
