const db = require('../db');

class OrderModel {
  /**
   * Creates an order header row.
   * @param  {Object} data     [{ userId, total, status }]
   * @param  {Object} client   [Optional pg client, so the write can join a transaction]
   * @return {Object}          [Created order record]
   */
  static async create({ userId, total, status = 'PENDING' }, client = db) {
    const result = await client.query(
      `INSERT INTO orders ("userId", total, status)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [userId, total, status]
    );

    return result.rows[0] || null;
  }

  static async updateStatus(id, status, client = db) {
    const result = await client.query(
      `UPDATE orders
       SET status = $1, modified = NOW()
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );

    return result.rows[0] || null;
  }

  static async findByUser(userId) {
    const result = await db.query(
      `SELECT o.*, COALESCE(SUM(oi.qty), 0)::int AS "itemCount"
       FROM orders o
       LEFT JOIN "orderItems" oi ON oi."orderId" = o.id
       WHERE o."userId" = $1
       GROUP BY o.id
       ORDER BY o.created DESC`,
      [userId]
    );

    return result.rows;
  }

  static async findById(id) {
    const result = await db.query('SELECT * FROM orders WHERE id = $1', [id]);

    return result.rows[0] || null;
  }
}

module.exports = OrderModel;
