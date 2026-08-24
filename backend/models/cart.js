const db = require('../db');

class CartModel {
  /**
   * Creates a new active cart for a user.
   * @param  {number} userId [User ID]
   * @return {Object}        [Created cart record]
   */
  static async create(userId) {
    const result = await db.query(
      `INSERT INTO carts ("userId") VALUES ($1) RETURNING *`,
      [userId]
    );

    return result.rows[0] || null;
  }

  /**
   * Loads the user's open cart. A user has at most one active cart at a time;
   * checking out converts the current one and a fresh cart takes its place.
   */
  static async findActiveByUser(userId) {
    const result = await db.query(
      `SELECT * FROM carts
       WHERE "userId" = $1 AND "isActive" = TRUE
       ORDER BY id DESC
       LIMIT 1`,
      [userId]
    );

    return result.rows[0] || null;
  }

  static async findOneById(id) {
    const result = await db.query('SELECT * FROM carts WHERE id = $1', [id]);

    return result.rows[0] || null;
  }

  /**
   * Closes a cart once its contents have become an order.
   */
  static async markConverted(id, client = db) {
    const result = await client.query(
      `UPDATE carts
       SET "isActive" = FALSE, converted = NOW(), modified = NOW()
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    return result.rows[0] || null;
  }
}

module.exports = CartModel;
