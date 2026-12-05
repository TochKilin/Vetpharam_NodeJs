const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const signToken = (user) =>
  jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

// Register
const register = async (req, res) => {
  const { username, email, password, first_name, last_name, phone } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'username, email and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'password must be at least 6 characters' });
  }

  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const hash = await bcrypt.hash(password, 10);
    const full_name = req.body.full_name || [first_name, last_name].filter(Boolean).join(' ') || null;

    const { rows } = await client.query(
      `INSERT INTO users (username, email, password, full_name, status, created_by, created_at)
       VALUES ($1, $2, $3, $4, true, $1, now())
       RETURNING id, username, email, full_name`,
      [username, email, hash, full_name]
    );
    const user = rows[0];

    if (first_name && last_name) {
      await client.query(
        `INSERT INTO user_profile (user_id, first_name, last_name, phone, created_by, created_at)
         VALUES ($1, $2, $3, $4, $5, now())`,
        [user.id, first_name, last_name, phone || null, username]
      );
    }

    await client.query('COMMIT');
    // If you want to login no auto register to login
    res.status(201).json({ user });
    // auto register and than login 
    // res.status(201).json({ user, token: signToken(user) });
  } catch (error) {
    await client.query('ROLLBACK');
    if (error.code === '23505') {
      return res.status(409).json({ error: 'username or email already exists' });
    }
    console.error(error);
    res.status(500).json({ error: 'server error' });
  } finally {
    client.release();
  }
};

// Login
const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'username and password are required' });
    }

    const { rows } = await db.query(
      'SELECT * FROM users WHERE username = $1 OR email = $1',
      [username]
    );
    const user = rows[0];

    if (!user || !user.status || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'invalid credentials' });
    }

    res.json({
      token: signToken(user),
      user: { id: user.id, username: user.username, email: user.email, full_name: user.full_name },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'server error' });
  }
};

// Me
const me = async (req, res) => {
  try {
    const { rows } = await db.query(
      'SELECT id, username, email, full_name, status FROM users WHERE id = $1',
      [req.user.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'user not found' });
    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'server error' });
  }
};

module.exports = { register, login, me };