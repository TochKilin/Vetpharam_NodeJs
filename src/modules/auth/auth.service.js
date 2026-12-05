const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../../config/env');
const { query, withTx } = require('../../config/db');
const HttpError = require('../../utils/HttpError');

const signToken = (user) =>
  jwt.sign({ id: user.id }, env.jwt.secret, { expiresIn: env.jwt.expiresIn });

// Register new users
exports.register = async ({ username, email, password, first_name, last_name, phone, full_name }) => {
  const hash = await bcrypt.hash(password, 10);
  const name = full_name || [first_name, last_name].filter(Boolean).join(' ') || null;
  const user = await withTx(async (c) => {
    const u = (await c.query(
      `INSERT INTO users (username,email,password,full_name,status,created_by,created_at)
       VALUES ($1,$2,$3,$4,true,$1,now()) RETURNING id,username,email,full_name`,
      [username, email, hash, name]
    )).rows[0];
    if (first_name && last_name) {
      await c.query(
        `INSERT INTO user_profile (user_id,first_name,last_name,phone,created_by,created_at)
         VALUES ($1,$2,$3,$4,$5,now())`,
        [u.id, first_name, last_name, phone || null, username]
      );
    }
    return u;
  });
  return { user, token: signToken(user) };
};

// Login users
exports.login = async ({ username, password }) => {
  const { rows } = await query(
    'SELECT * FROM users WHERE username=$1 OR email=$1',
    [username]
  );
  const u = rows[0];
  if (!u || !u.status || !(await bcrypt.compare(password, u.password))) {
    throw new HttpError(401, 'Invalid credentials');
  }
  return {
    token: signToken(u),
    user: { id: u.id, username: u.username, email: u.email, full_name: u.full_name },
  };
};

// Profile me
exports.me = async (authUser) => {
  const { rows } = await query('SELECT * FROM user_profile WHERE user_id=$1', [authUser.id]);
  return { ...authUser, profile: rows[0] || null };
};