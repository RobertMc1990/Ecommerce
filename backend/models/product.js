const db = require('../db');

class ProductModel {
  /**
   * Lists products, optionally filtered by a search term and paginated.
   * @param  {Object} options [{ search, limit, offset }]
   * @return {Array}          [Product records]
   */
  static async find(options = {}) {
    const { search, limit, offset } = options;

    const values = [];
    let statement = 'SELECT * FROM products';

    if (search) {
      values.push(`%${search}%`);
      statement += ` WHERE name ILIKE $${values.length} OR description ILIKE $${values.length}`;
    }

    statement += ' ORDER BY id ASC';

    if (limit) {
      values.push(Number(limit));
      statement += ` LIMIT $${values.length}`;
    }

    if (offset) {
      values.push(Number(offset));
      statement += ` OFFSET $${values.length}`;
    }

    const result = await db.query(statement, values);

    return result.rows;
  }

  static async findOne(id) {
    const result = await db.query('SELECT * FROM products WHERE id = $1', [id]);

    return result.rows[0] || null;
  }
}

module.exports = ProductModel;
