const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const jwt = require('jsonwebtoken');
const env = require('../../config/env');
const { query, withTx } = require('../../config/db');
const HttpError = require('../../utils/HttpError');

const signToken = (user) => jwt.sign({ id: user.id }, env.jwt.secret, { expiresIn: env.jwt.expiresIn });

// Register new users
exports.register = async ({ username, email, password, first_name, last_name, phone, full_name }) => {
  const hash = await bcrypt.hash(password, 10);
  const name = full_name || [first_name, last_name].filter(Boolean).join(' ') || null;
  const user = await withTx(async (c) => {
    const u = (
      await c.query(
        `INSERT INTO users (username,email,password,full_name,status,created_by,created_at)
       VALUES ($1,$2,$3,$4,true,$1,now()) RETURNING id,username,email,full_name`,
        [username, email, hash, name]
      )
    ).rows[0];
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
  const { rows } = await query('SELECT * FROM users WHERE username=$1 OR email=$1', [username]);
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
// Change a password only after verifying the current password.
exports.changePassword = async (userId, username, { current_password, new_password }) => {
  const user = (await query('SELECT password FROM users WHERE id=$1 AND status=true', [userId])).rows[0];
  if (!user) throw new HttpError(404, 'User not found');
  if (!(await bcrypt.compare(current_password, user.password))) {
    throw new HttpError(400, 'Current password is incorrect');
  }

  const hash = await bcrypt.hash(new_password, 10);
  await query('UPDATE users SET password=$1, updated_by=$2, updated_at=now() WHERE id=$3', [hash, username, userId]);
  return { message: 'Password changed successfully' };
};

const passwordResetMessage = 'If an account exists for that email, a password reset link has been sent.';

exports.forgotPassword = async (email) => {
  const mail = env.mail;
  const emailEnabled = Boolean(mail.host && mail.from);
  if (!emailEnabled && env.nodeEnv !== 'development') {
    throw new HttpError(503, 'Password reset email is not configured');
  }

  const user = (await query('SELECT id FROM users WHERE lower(email)=lower($1) AND status=true', [email])).rows[0];
  if (!user) return { message: passwordResetMessage };

  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  await withTx(async (client) => {
    await client.query('UPDATE password_resets SET used_at=now() WHERE user_id=$1 AND used_at IS NULL', [user.id]);
    await client.query(
      `INSERT INTO password_resets (user_id, token_hash, expires_at)
       VALUES ($1, $2, now() + interval '30 minutes')`,
      [user.id, tokenHash]
    );
  });

  const resetUrl = `${mail.frontendUrl.replace(/\/$/, '')}/?resetToken=${token}`;
  if (emailEnabled) {
    const transporter = nodemailer.createTransport({
      host: mail.host,
      port: mail.port,
      secure: mail.secure,
      auth: mail.user ? { user: mail.user, pass: mail.password } : undefined,
    });
    await transporter.sendMail({
      from: mail.from,
      to: email,
      subject: 'Reset your VetPharma password',
      text: `Use this link to reset your password. It expires in 30 minutes: ${resetUrl}`,
      html: `<p>We received a request to reset your VetPharma password.</p><p><a href="${resetUrl}">Reset password</a></p><p>This link expires in 30 minutes. If you did not request this, you can ignore this email.</p>`,
    });
  }

  return {
    message: passwordResetMessage,
    ...(env.nodeEnv === 'development' ? { resetUrl } : {}),
  };
};
exports.resetPassword = async ({ token, new_password }) => {
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  return withTx(async (client) => {
    const reset = (
      await client.query(
        `SELECT pr.id, pr.user_id, u.username
         FROM password_resets pr
         JOIN users u ON u.id=pr.user_id
         WHERE pr.token_hash=$1 AND pr.used_at IS NULL
           AND pr.expires_at > now() AND u.status=true
         FOR UPDATE OF pr`,
        [tokenHash]
      )
    ).rows[0];
    if (!reset) throw new HttpError(400, 'This password reset link is invalid or has expired');

    const passwordHash = await bcrypt.hash(new_password, 10);
    await client.query('UPDATE users SET password=$1, updated_by=$2, updated_at=now() WHERE id=$3', [
      passwordHash,
      reset.username,
      reset.user_id,
    ]);
    await client.query('UPDATE password_resets SET used_at=now() WHERE user_id=$1 AND used_at IS NULL', [
      reset.user_id,
    ]);
    return { message: 'Password reset successfully' };
  });
};

// Users can edit only their own basic account and profile details.
exports.updateProfile = async (authUser, body) => {
  const profileFields = ['first_name', 'last_name', 'phone', 'avatar_url'];

  await withTx(async (client) => {
    const userFields = ['email', 'full_name'].filter((field) => body[field] !== undefined);
    if (userFields.length) {
      const assignments = userFields.map((field, index) => `${field}=$${index + 1}`);
      assignments.push(`updated_by=$${userFields.length + 1}`, `updated_at=now()`);
      const result = await client.query(
        `UPDATE users SET ${assignments.join(',')} WHERE id=$${userFields.length + 2} AND status=true`,
        [...userFields.map((field) => body[field]), authUser.username, authUser.id]
      );
      if (!result.rowCount) throw new HttpError(404, 'User not found');
    }

    const existingProfile = (
      await client.query('SELECT user_id FROM user_profile WHERE user_id=$1 FOR UPDATE', [authUser.id])
    ).rows[0];
    const fields = profileFields.filter((field) => body[field] !== undefined);

    if (existingProfile && fields.length) {
      const assignments = fields.map((field, index) => `${field}=$${index + 1}`);
      assignments.push(`updated_by=$${fields.length + 1}`, `updated_at=now()`);
      await client.query(`UPDATE user_profile SET ${assignments.join(',')} WHERE user_id=$${fields.length + 2}`, [
        ...fields.map((field) => body[field]),
        authUser.username,
        authUser.id,
      ]);
    } else if (!existingProfile && fields.some((field) => body[field])) {
      const fullNameParts = String(body.full_name || '')
        .trim()
        .split(/\s+/)
        .filter(Boolean);
      const firstName = body.first_name || fullNameParts[0];
      const lastName = body.last_name || fullNameParts.slice(1).join(' ');
      if (!firstName || !lastName) {
        throw new HttpError(400, 'First and last name are required to create a profile');
      }

      const values = {
        first_name: firstName,
        last_name: lastName,
        ...Object.fromEntries(
          fields.filter((field) => !['first_name', 'last_name'].includes(field)).map((field) => [field, body[field]])
        ),
      };
      const columns = Object.keys(values);
      await client.query(
        `INSERT INTO user_profile (user_id,${columns.join(',')},created_by,created_at)
         VALUES ($1,${columns.map((_, index) => `$${index + 2}`).join(',')},$${columns.length + 2},now())`,
        [authUser.id, ...columns.map((column) => values[column]), authUser.username]
      );
    }
  });

  const user = (await query('SELECT id,username,email,full_name,status FROM users WHERE id=$1', [authUser.id])).rows[0];
  user.profile = (await query('SELECT * FROM user_profile WHERE user_id=$1', [authUser.id])).rows[0] || null;
  return user;
};
