const bcrypt = require('bcryptjs');
const createError = require('http-errors');

const UserModel = require('../models/user');
const CartModel = require('../models/cart');
const sanitizeUser = require('../utils/sanitizeUser');

const SALT_ROUNDS = 10;
const MIN_PASSWORD_LENGTH = 8;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

class AuthService {
  /**
   * Registers a new local account and gives it an empty cart.
   * @param  {Object} data [{ email, password, firstName, lastName }]
   * @return {Object}      [Created user, without the password hash]
   */
  async register(data) {
    const { email, password, firstName, lastName } = data;

    if (!email || !EMAIL_PATTERN.test(email)) {
      throw createError(400, 'A valid email address is required');
    }

    if (!password || password.length < MIN_PASSWORD_LENGTH) {
      throw createError(400, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
    }

    const existing = await UserModel.findOneByEmail(email.toLowerCase());

    if (existing) {
      throw createError(409, 'That email address is already registered');
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await UserModel.create({
      email: email.toLowerCase(),
      password: hashedPassword,
      firstName: firstName || null,
      lastName: lastName || null
    });

    await CartModel.create(user.id);

    return sanitizeUser(user);
  }

  /**
   * Verifies a set of local credentials.
   * @return {Object} [Matching user, without the password hash]
   */
  async login({ email, password }) {
    if (!email || !password) {
      throw createError(400, 'Email and password are both required');
    }

    const user = await UserModel.findOneByEmail(email.toLowerCase());

    // The same message is returned whether the email or the password was wrong,
    // so the response cannot be used to discover which accounts exist.
    if (!user || !user.password) {
      throw createError(401, 'Incorrect email or password');
    }

    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      throw createError(401, 'Incorrect email or password');
    }

    return sanitizeUser(user);
  }

  /**
   * Resolves a third-party profile to a local account, creating one on first use.
   * @param  {String} provider [Either 'google' or 'facebook']
   * @param  {Object} profile  [Passport profile]
   * @return {Object}          [User, without the password hash]
   */
  async findOrCreateOAuthUser(provider, profile) {
    const { id, displayName, name, emails } = profile;
    const email = emails?.[0]?.value?.toLowerCase() || null;

    const existingByProvider = await UserModel.findOneByProviderId(provider, id);

    if (existingByProvider) {
      return sanitizeUser(existingByProvider);
    }

    const providerData = { id, displayName: displayName || null, email };

    // If the address is already registered locally, link the provider to that
    // account instead of creating a second one for the same person.
    if (email) {
      const existingByEmail = await UserModel.findOneByEmail(email);

      if (existingByEmail) {
        const linked = await UserModel.update({
          id: existingByEmail.id,
          [provider]: providerData
        });

        return sanitizeUser(linked);
      }
    }

    const user = await UserModel.create({
      email,
      firstName: name?.givenName || displayName?.split(' ')[0] || null,
      lastName: name?.familyName || null,
      [provider]: providerData
    });

    await CartModel.create(user.id);

    return sanitizeUser(user);
  }
}

module.exports = AuthService;
