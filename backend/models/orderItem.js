const db = require('../db');
const pgp = require('pg-promise')({ capSQL: true });

const COLUMNS = new pgp.helpers.ColumnSet(
  ['orderId', 'productId', 'name', 'description', 'image', 'price', 'qty'],
  { table: 'orderItems' }
);

class OrderItemModel {
  /**
   * Writes every line of an order in a single statement. Product details are
   * copied in rather than referenced so the order stays an accurate receipt.
   * @param  {number} orderId [Order ID]
   * @param  {Array}  items   [Cart items being purchased]
   * @param  {Object} client  [Optional pg client for transactional writes]
   * @return {Array}          [Created order item records]
   */
  static async bulkCreate(orderId, items, client = db) {
    if (!items.length) {
      return [];
    }

    const rows = items.map((item) => ({
      orderId,
      productId: item.productId,
      name: item.name,
      description: item.description,
      image: item.image,
      price: item.price,
      qty: item.qty
    }));

    const statement = pgp.helpers.insert(rows, COLUMNS) + ' RETURNING *';
    const result = await client.query(statement);

    return result.rows;
  }

  static async find(orderId) {
    const result = await db.query(
      `SELECT *
       FROM "orderItems"
       WHERE "orderId" = $1
       ORDER BY id ASC`,
      [orderId]
    );

    return result.rows;
  }
}

module.exports = OrderItemModel;
