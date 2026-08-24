const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;

const AuthService = require('../services/AuthService');
const UserModel = require('../models/user');
const sanitizeUser = require('../utils/sanitizeUser');
const { FACEBOOK, GOOGLE } = require('../config');

const AuthServiceInstance = new AuthService();

module.exports = (app) => {
  app.use(passport.initialize());
  app.use(passport.session());

  // Only the user ID goes into the session cookie's server-side record.
  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  // Each request reloads the user so req.user reflects the current database row.
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await UserModel.findOneById(id);

      if (!user) {
        return done(null, false);
      }

      return done(null, sanitizeUser(user));
    } catch (err) {
      return done(err);
    }
  });

  passport.use(
    new LocalStrategy({ usernameField: 'email', passwordField: 'password' }, async (email, password, done) => {
      try {
        const user = await AuthServiceInstance.login({ email, password });

        return done(null, user);
      } catch (err) {
        // A failed credential check is a normal outcome, not a server error, so
        // it is reported as an authentication failure with its message.
        if (err.status === 401 || err.status === 400) {
          return done(null, false, { message: err.message });
        }

        return done(err);
      }
    })
  );

  if (GOOGLE.ENABLED) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: GOOGLE.CLIENT_ID,
          clientSecret: GOOGLE.CLIENT_SECRET,
          callbackURL: GOOGLE.CALLBACK_URL,
          scope: ['profile', 'email']
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            const user = await AuthServiceInstance.findOrCreateOAuthUser('google', profile);

            return done(null, user);
          } catch (err) {
            return done(err);
          }
        }
      )
    );
  }

  if (FACEBOOK.ENABLED) {
    passport.use(
      new FacebookStrategy(
        {
          clientID: FACEBOOK.CLIENT_ID,
          clientSecret: FACEBOOK.CLIENT_SECRET,
          callbackURL: FACEBOOK.CALLBACK_URL,
          profileFields: ['id', 'displayName', 'name', 'emails']
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            const user = await AuthServiceInstance.findOrCreateOAuthUser('facebook', profile);

            return done(null, user);
          } catch (err) {
            return done(err);
          }
        }
      )
    );
  }

  return passport;
};
