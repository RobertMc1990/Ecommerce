const createError = require('http-errors');

const db = require('../db');
const CartModel = require('../models/cart');
const CartItemModel = require('../models/cartItem');
const OrderModel = require('../models/order');
const OrderItemModel = require('../models/orderItem');
const ProductModel = require('../models/product');

const calculateTotal = (items) =>
  items.reduce((total, item) => total + item.price * item.qty, 0);

class CartService {
  /**
   * Returns the user's active cart, creating one if they somehow have none.
   */
  async getOrCreateCart(userId) {
    const existing = await CartModel.findActiveByUser(userId);

    if (existing) {
      return existing;
    }

    return CartModel.create(userId);
  }

  /**
   * Loads the active cart along with its line items and computed total.
   */
  async loadCart(userId) {
    const cart = await this.getOrCreateCart(userId);
    const items = await CartItemModel.find(cart.id);

    return { ...cart, items, total: calculateTotal(items) };
  }

  async addItem(userId, { productId, qty = 1 }) {
    const quantity = Number(qty);

    if (!productId) {
      throw createError(400, 'A productId is required');
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw createError(400, 'Quantity must be a positive whole number');
    }

    const product = await ProductModel.findOne(productId);

    if (!product) {
      throw createError(404, 'Product not found');
    }

    const cart = await this.getOrCreateCart(userId);
    await CartItemModel.upsert({ cartId: cart.id, productId, qty: quantity });

    return this.loadCart(userId);
  }

  async updateItem(userId, cartItemId, { qty }) {
    const quantity = Number(qty);

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw createError(400, 'Quantity must be a positive whole number');
    }

    await this.assertItemBelongsToUser(userId, cartItemId);
    await CartItemModel.update(cartItemId, { qty: quantity });

    return this.loadCart(userId);
  }

  async removeItem(userId, cartItemId) {
    await this.assertItemBelongsToUser(userId, cartItemId);
    await CartItemModel.delete(cartItemId);

    return this.loadCart(userId);
  }

  /**
   * Confirms a cart line actually belongs to the requesting user, so one account
   * cannot alter another account's cart by guessing item IDs.
   */
  async assertItemBelongsToUser(userId, cartItemId) {
    const item = await CartItemModel.findOneById(cartItemId);

    if (!item) {
      throw createError(404, 'Cart item not found');
    }

    const cart = await CartModel.findOneById(item.cartId);

    if (!cart || cart.userId !== userId) {
      throw createError(403, 'That cart item does not belong to you');
    }

    return item;
  }

  /**
   * Turns the active cart into an order.
   *
   * Payment is simulated: a real integration would charge a payment processor
   * here and only mark the order COMPLETE once the charge succeeded. The order,
   * its items and the cart conversion are written in one transaction so a
   * failure cannot leave a half-finished order behind.
   *
   * @param  {number} userId      [Buyer]
   * @param  {Object} paymentInfo [{ cardholderName, cardNumber, ... }]
   * @return {Object}             [Created order with its items]
   */
  async checkout(userId, paymentInfo = {}) {
    const cart = await CartModel.findActiveByUser(userId);

    if (!cart) {
      throw createError(400, 'You do not have an active cart');
    }

    const items = await CartItemModel.find(cart.id);

    if (!items.length) {
      throw createError(400, 'Your cart is empty');
    }

    this.validatePaymentInfo(paymentInfo);

    const total = calculateTotal(items);
    const client = await db.pool.connect();

    try {
      await client.query('BEGIN');

      const order = await OrderModel.create({ userId, total, status: 'PENDING' }, client);
      const orderItems = await OrderItemModel.bulkCreate(order.id, items, client);

      const completedOrder = await OrderModel.updateStatus(order.id, 'COMPLETE', client);

      await CartItemModel.deleteByCart(cart.id, client);
      await CartModel.markConverted(cart.id, client);

      await client.query('COMMIT');

      // A fresh cart for the next shop, created outside the transaction so a
      // failure there cannot roll back a completed order.
      await CartModel.create(userId);

      return { ...completedOrder, items: orderItems };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  validatePaymentInfo(paymentInfo) {
    const { cardholderName, cardNumber, expiry, cvv } = paymentInfo;

    if (!cardholderName || !cardNumber || !expiry || !cvv) {
      throw createError(400, 'Complete payment details are required to check out');
    }

    const digits = String(cardNumber).replace(/\s+/g, '');

    if (!/^\d{13,19}$/.test(digits)) {
      throw createError(400, 'That card number does not look valid');
    }
  }
}

module.exports = CartService;
