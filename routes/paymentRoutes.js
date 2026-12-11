const express = require('express');
const db = require('../config/db');
const { authRequired } = require('../middleware/auth');
const router = express.Router();

// Explicitly a classroom/demo flow. This does not contact a bank or payment gateway.
router.post('/:orderId/demo-complete', authRequired, async (req, res) => {
  try {
    const [orders] = await db.execute('SELECT order_id FROM orders WHERE order_id = ? AND user_id = ?', [req.params.orderId, req.user.id]);
    if (!orders.length) return res.status(404).json({ message: 'Order not found.' });
    const [payments] = await db.execute('SELECT payment_method, payment_status FROM payments WHERE order_id = ?', [req.params.orderId]);
    if (!payments.length) return res.status(404).json({ message: 'Payment record not found.' });
    if (payments[0].payment_method === 'cash_on_delivery') return res.status(400).json({ message: 'Cash on Delivery is paid when the order arrives.' });
    const transactionId = `DEMO-${Date.now()}`;
    await db.execute('UPDATE payments SET payment_status = ?, transaction_id = ? WHERE order_id = ?', ['completed', transactionId, req.params.orderId]);
    res.json({ message: 'Demo payment marked successful. No money was charged.', transaction_id: transactionId, payment_status: 'completed' });
  } catch (error) { res.status(500).json({ message: 'Unable to update demo payment.' }); }
});

module.exports = router;
