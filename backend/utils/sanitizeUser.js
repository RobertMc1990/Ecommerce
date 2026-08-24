/**
 * Strips the password hash before a user record is sent to a client or written
 * into the session.
 */
module.exports = function sanitizeUser(user) {
  if (!user) {
    return null;
  }

  const { password, ...safeUser } = user;

  return safeUser;
};
