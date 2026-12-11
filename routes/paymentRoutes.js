const express = require('express');
const router = express.Router();

router.get('/config', (req, res) => {
  res.json({
    codEnabled: true,
    upiEnabled: false,
    cardEnabled: false,
    message: 'Cash on Delivery is active. Online UPI and Card gateways require merchant gateway configuration.'
  });
});

module.exports = router;
