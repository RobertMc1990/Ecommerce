const db = require('../db');

class CartItemModel {
  /**
   * Adds a product to a cart. Adding a product that is already in the cart bumps
   * the quantity instead of creating a duplicate line.
   * @return {Object} [Created or updated cart item row]
   */
  static async upsert({ cartId, productId, qty = 1 }) {
    const result = await db.query(
      `INSERT INTO "cartItems" ("cartId", "productId", qty)
       VALUES ($1, $2, $3)
       ON CONFLICT ("cartId", "productId")
       DO UPDATE SET qty = "cartItems".qty + EXCLUDED.qty, modified = NOW()
       RETURNING *`,
      [cartId, productId, qty]
    );

    return result.rows[0] || null;
  }

  static async update(id, { qty }) {
    const result = await db.query(
      `UPDATE "cartItems"
       SET qty = $1, modified = NOW()
       WHERE id = $2
       RETURNING *`,
      [qty, id]
    );

    return result.rows[0] || null;
  }

  /**
   * Returns the cart's line items joined to their product details.
   */
  static async find(cartId) {
    const result = await db.query(
      `SELECT
         ci.id            AS "cartItemId",
         ci.qty,
         ci."cartId",
         p.id             AS "productId",
         p.name,
         p.description,
         p.image,
         p.price
       FROM "cartItems" ci
       INNER JOIN products p ON p.id = ci."productId"
       WHERE ci."cartId" = $1
       ORDER BY ci.id ASC`,
      [cartId]
    );

    return result.rows;
  }

  static async findOneById(id) {
    const result = await db.query('SELECT * FROM "cartItems" WHERE id = $1', [id]);

    return result.rows[0] || null;
  }

  static async delete(id) {
    const result = await db.query(
      'DELETE FROM "cartItems" WHERE id = $1 RETURNING *',
      [id]
    );

    return result.rows[0] || null;
  }

  static async deleteByCart(cartId, client = db) {
    await client.query('DELETE FROM "cartItems" WHERE "cartId" = $1', [cartId]);
  }
}

module.exports = CartItemModel;
