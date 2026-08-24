const createError = require('http-errors');
const ProductModel = require('../models/product');

class ProductService {
  async list(options = {}) {
    return ProductModel.find(options);
  }

  async get(id) {
    // Guard the cast so a non-numeric path segment becomes a clean 404 rather
    // than a Postgres type error.
    if (!/^\d+$/.test(String(id))) {
      throw createError(404, 'Product not found');
    }

    const product = await ProductModel.findOne(id);

    if (!product) {
      throw createError(404, 'Product not found');
    }

    return product;
  }
}

module.exports = ProductService;
