const express = require('express');
const createError = require('http-errors');
const passport = require('passport');

const AuthService = require('../services/AuthService');
const CartService = require('../services/CartService');
const requireAuth = require('../middleware/requireAuth');
const { CLIENT_URL, FACEBOOK, GOOGLE } = require('../config');

const AuthServiceInstance = new AuthService();
const CartServiceInstance = new CartService();

const router = express.Router();

/**
 * Promisified req.login, so the session is written before the response is sent.
 */
const startSession = (req, user) =>
  new Promise((resolve, reject) => {
    req.login(user, (err) => (err ? reject(err) : resolve()));
  });

// Reports which third-party logins are configured so the login page can show only
// the buttons that will actually work.
router.get('/providers', (req, res) => {
  res.json({ google: GOOGLE.ENABLED, facebook: FACEBOOK.ENABLED });
});

router.post('/register', async (req, res, next) => {
  try {
    const user = await AuthServiceInstance.register(req.body);

    // Registering signs the new account in immediately.
    await startSession(req, user);

    const cart = await CartServiceInstance.loadCart(user.id);

    res.status(201).json({ user, cart, loggedIn: true });
  } catch (err) {
    next(err);
  }
});

router.post('/login', (req, res, next) => {
  // The custom callback turns Passport's redirect-oriented default into JSON.
  passport.authenticate('local', async (err, user, info) => {
    if (err) {
      return next(err);
    }

    if (!user) {
      return next(createError(401, info?.message || 'Incorrect email or password'));
    }

    try {
      await startSession(req, user);

      const cart = await CartServiceInstance.loadCart(user.id);

      return res.json({ user, cart, loggedIn: true });
    } catch (sessionErr) {
      return next(sessionErr);
    }
  })(req, res, next);
});

router.post('/logout', requireAuth, (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }

    // Dropping the session record as well means the cookie cannot be replayed.
    return req.session.destroy((destroyErr) => {
      if (destroyErr) {
        return next(destroyErr);
      }

      res.clearCookie('ecommerce.sid');

      return res.json({ loggedIn: false, message: 'Signed out' });
    });
  });
});

// Deliberately unguarded: the frontend calls this on boot to discover whether
// there is an existing session, and "no" is a valid answer rather than an error.
router.get('/logged_in', async (req, res, next) => {
  try {
    if (!req.isAuthenticated() || !req.user) {
      return res.json({ loggedIn: false, user: null, cart: null });
    }

    const cart = await CartServiceInstance.loadCart(req.user.id);

    return res.json({ loggedIn: true, user: req.user, cart });
  } catch (err) {
    return next(err);
  }
});

/**
 * Builds the pair of routes an OAuth provider needs: one to start the handshake
 * and one for the provider to return to.
 */
const mountOAuthRoutes = (provider, isEnabled, scope) => {
  router.get(`/${provider}`, (req, res, next) => {
    if (!isEnabled) {
      return next(
        createError(501, `${provider} login is not configured on this server`)
      );
    }

    return passport.authenticate(provider, { scope })(req, res, next);
  });

  router.get(`/${provider}/callback`, (req, res, next) => {
    if (!isEnabled) {
      return next(
        createError(501, `${provider} login is not configured on this server`)
      );
    }

    return passport.authenticate(provider, {
      successRedirect: CLIENT_URL,
      failureRedirect: `${CLIENT_URL}/login?error=oauth`
    })(req, res, next);
  });
};

mountOAuthRoutes('google', GOOGLE.ENABLED, ['profile', 'email']);
mountOAuthRoutes('facebook', FACEBOOK.ENABLED, ['email']);

module.exports = router;
