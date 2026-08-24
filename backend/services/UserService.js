const createError = require('http-errors');
const UserModel = require('../models/user');
const sanitizeUser = require('../utils/sanitizeUser');

const UPDATABLE_FIELDS = ['firstName', 'lastName', 'email'];

class UserService {
  async get(id) {
    const user = await UserModel.findOneById(id);

    if (!user) {
      throw createError(404, 'User record not found');
    }

    return sanitizeUser(user);
  }

  /**
   * Updates the signed-in user's own profile. Only an allow-list of fields can be
   * changed, which keeps the password hash and OAuth links out of reach.
   */
  async update(id, data) {
    const updates = {};

    for (const field of UPDATABLE_FIELDS) {
      if (data[field] !== undefined) {
        updates[field] = data[field];
      }
    }

    if (!Object.keys(updates).length) {
      throw createError(400, 'No updatable fields were provided');
    }

    if (updates.email) {
      updates.email = updates.email.toLowerCase();

      const existing = await UserModel.findOneByEmail(updates.email);

      if (existing && existing.id !== Number(id)) {
        throw createError(409, 'That email address is already registered');
      }
    }

    const user = await UserModel.update({ id, ...updates });

    return sanitizeUser(user);
  }
}

module.exports = UserService;
