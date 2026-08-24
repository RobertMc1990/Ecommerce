const express = require('express');

const authRouter = require('./auth');
const cartRouter = require('./cart');
const orderRouter = require('./order');
const productRouter = require('./product');
const userRouter = require('./user');

module.exports = (app) => {
  const api = express.Router();

  api.get('/health', (req, res) => {
    res.json({ status: 'ok', uptime: process.uptime() });
  });

  api.use('/auth', authRouter);
  api.use('/products', productRouter);
  api.use('/carts', cartRouter);
  api.use('/orders', orderRouter);
  api.use('/users', userRouter);

  app.use('/api', api);
};
