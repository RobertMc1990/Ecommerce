const express = require('express');

const OrderService = require('../services/OrderService');
const requireAuth = require('../middleware/requireAuth');

const OrderServiceInstance = new OrderService();
const router = express.Router();

router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const orders = await OrderServiceInstance.list(req.user.id);

    res.json(orders);
  } catch (err) {
    next(err);
  }
});

router.get('/:orderId', async (req, res, next) => {
  try {
    const order = await OrderServiceInstance.getForUser(req.user.id, req.params.orderId);

    res.json(order);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
