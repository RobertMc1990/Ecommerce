const express = require('express');

const CartService = require('../services/CartService');
const requireAuth = require('../middleware/requireAuth');

const CartServiceInstance = new CartService();
const router = express.Router();

// Every cart action is tied to the signed-in user, so the guard covers the
// whole router rather than each route individually.
router.use(requireAuth);

router.get('/mine', async (req, res, next) => {
  try {
    const cart = await CartServiceInstance.loadCart(req.user.id);

    res.json(cart);
  } catch (err) {
    next(err);
  }
});

router.post('/mine/items', async (req, res, next) => {
  try {
    const cart = await CartServiceInstance.addItem(req.user.id, req.body);

    res.status(201).json(cart);
  } catch (err) {
    next(err);
  }
});

router.put('/mine/items/:cartItemId', async (req, res, next) => {
  try {
    const cart = await CartServiceInstance.updateItem(
      req.user.id,
      req.params.cartItemId,
      req.body
    );

    res.json(cart);
  } catch (err) {
    next(err);
  }
});

router.delete('/mine/items/:cartItemId', async (req, res, next) => {
  try {
    const cart = await CartServiceInstance.removeItem(req.user.id, req.params.cartItemId);

    res.json(cart);
  } catch (err) {
    next(err);
  }
});

router.post('/mine/checkout', async (req, res, next) => {
  try {
    const order = await CartServiceInstance.checkout(req.user.id, req.body.paymentInfo);

    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
