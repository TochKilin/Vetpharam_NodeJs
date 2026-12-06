const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { query } = require('../config/db');
const { ADMIN_ROLE } = require('../constants');
const HttpError = require('../utils/HttpError');
const asyncHandler = require('../utils/asyncHandler');

// Verify JWT load the user with roles + permissions into 
const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new HttpError(401, 'Missing token');

  let payload;
  try {
    payload = jwt.verify(token, env.jwt.secret);
  } catch {
    throw new HttpError(401, 'Invalid or expired token');
  }

  const { rows } = await query(
    `SELECT u.id, u.username, u.status,
            COALESCE(array_agg(DISTINCT r.name) FILTER (WHERE r.name IS NOT NULL), '{}') AS roles,
            COALESCE(array_agg(DISTINCT p.name) FILTER (WHERE p.name IS NOT NULL), '{}') AS permissions
     FROM users u
     LEFT JOIN user_roles ur ON ur.user_id = u.id
     LEFT JOIN roles r ON r.id = ur.role_id AND r.status = true
     LEFT JOIN role_permissions rp ON rp.role_id = r.id
     LEFT JOIN permissions p ON p.id = rp.permission_id AND p.status = true
     WHERE u.id = $1 GROUP BY u.id`,
    [payload.id]
  );
  const user = rows[0];
  if (!user || !user.status) throw new HttpError(401, 'User inactive or not found');
  req.user = user;
  next();
});


// Allow admins or users holding at least one of the given permissions 
const authorize = (...permissions) => (req, res, next) => {
  const { roles, permissions: owned } = req.user;
  const isAdmin = roles.some((r) => r.toLowerCase() === ADMIN_ROLE.toLowerCase());
  if (isAdmin || permissions.some((p) => owned.includes(p))) return next();
  next(new HttpError(403, 'Forbidden'));
};

module.exports = { authenticate, authorize };
