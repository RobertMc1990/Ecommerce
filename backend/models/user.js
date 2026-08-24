const db = require('../db');
const pgp = require('pg-promise')({ capSQL: true });

class UserModel {
  /**
   * Creates a new user record.
   * @param  {Object}      data [User columns to insert]
   * @return {Object|null}      [Created user record]
   */
  static async create(data) {
    const statement = pgp.helpers.insert(data, null, 'users') + ' RETURNING *';
    const result = await db.query(statement);

    return result.rows[0] || null;
  }

  /**
   * Updates a user record.
   * @param  {Object}      data [User columns to update, including id]
   * @return {Object|null}      [Updated user record]
   */
  static async update(data) {
    const { id, ...params } = data;
    params.modified = new Date().toISOString();

    const condition = pgp.as.format(' WHERE id = ${id} RETURNING *', { id });
    const statement = pgp.helpers.update(params, null, 'users') + condition;
    const result = await db.query(statement);

    return result.rows[0] || null;
  }

  static async findOneByEmail(email) {
    const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);

    return result.rows[0] || null;
  }

  static async findOneById(id) {
    const result = await db.query('SELECT * FROM users WHERE id = $1', [id]);

    return result.rows[0] || null;
  }

  static async findOneByProviderId(provider, providerId) {
    // The provider name is restricted to a known allow-list because it is
    // interpolated into the statement rather than passed as a bound parameter.
    if (!['google', 'facebook'].includes(provider)) {
      throw new Error(`Unsupported OAuth provider: ${provider}`);
    }

    const result = await db.query(
      `SELECT * FROM users WHERE ${provider} ->> 'id' = $1`,
      [providerId]
    );

    return result.rows[0] || null;
  }
}

module.exports = UserModel;
