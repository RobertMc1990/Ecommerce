const express = require('express');
const ProductService = require('../services/ProductService');

const ProductServiceInstance = new ProductService();
const router = express.Router();

// Browsing the catalog is open to everyone; only cart and order actions require
// a login.
router.get('/', async (req, res, next) => {
  try {
    const { search, limit, offset } = req.query;
    const products = await ProductServiceInstance.list({ search, limit, offset });

    res.json(products);
  } catch (err) {
    next(err);
  }
});

router.get('/:productId', async (req, res, next) => {
  try {
    const product = await ProductServiceInstance.get(req.params.productId);

    res.json(product);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
