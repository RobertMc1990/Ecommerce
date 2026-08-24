const createError = require('http-errors');

const OrderModel = require('../models/order');
const OrderItemModel = require('../models/orderItem');

class OrderService {
  /**
   * Lists the signed-in user's orders, newest first.
   */
  async list(userId) {
    return OrderModel.findByUser(userId);
  }

  /**
   * Loads a single order with its line items, refusing orders owned by others.
   */
  async getForUser(userId, orderId) {
    if (!/^\d+$/.test(String(orderId))) {
      throw createError(404, 'Order not found');
    }

    const order = await OrderModel.findById(orderId);

    if (!order) {
      throw createError(404, 'Order not found');
    }

    if (order.userId !== userId) {
      throw createError(403, 'That order does not belong to you');
    }

    const items = await OrderItemModel.find(order.id);

    return { ...order, items };
  }
}

module.exports = OrderService;
