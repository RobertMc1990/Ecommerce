const express = require('express');
const createError = require('http-errors');

const UserService = require('../services/UserService');
const requireAuth = require('../middleware/requireAuth');

const UserServiceInstance = new UserService();
const router = express.Router();

router.use(requireAuth);

/**
 * Rejects attempts to read or edit somebody else's profile.
 */
const requireSelf = (req, res, next) => {
  if (String(req.user.id) !== String(req.params.userId)) {
    return next(createError(403, 'You can only access your own profile'));
  }

  return next();
};

router.get('/me', async (req, res, next) => {
  try {
    const user = await UserServiceInstance.get(req.user.id);

    res.json(user);
  } catch (err) {
    next(err);
  }
});

router.get('/:userId', requireSelf, async (req, res, next) => {
  try {
    const user = await UserServiceInstance.get(req.params.userId);

    res.json(user);
  } catch (err) {
    next(err);
  }
});

router.put('/:userId', requireSelf, async (req, res, next) => {
  try {
    const user = await UserServiceInstance.update(req.params.userId, req.body);

    res.json(user);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
