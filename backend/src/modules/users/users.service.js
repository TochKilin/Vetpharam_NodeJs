const bcrypt = require('bcryptjs');
const { query, withTx } = require('../../config/db');
const HttpError = require('../../utils/HttpError');

const PROFILE_COLS = ['first_name', 'last_name', 'gender', 'phone', 'address', 'avatar_url', 'data_of_birth'];

exports.list = async () => {
  const { rows } = await query(
    `SELECT u.id,u.username,u.email,u.full_name,u.status,p.phone,
            COALESCE(array_agg(r.name) FILTER (WHERE r.name IS NOT NULL),'{}') AS roles
     FROM users u LEFT JOIN user_profile p ON p.user_id=u.id
     LEFT JOIN user_roles ur ON ur.user_id=u.id LEFT JOIN roles r ON r.id=ur.role_id
     GROUP BY u.id,p.phone ORDER BY u.id`
  );
  return rows;
};

exports.getById = async (id) => {
  const u = (await query('SELECT id,username,email,full_name,status FROM users WHERE id=$1', [id])).rows[0];
  if (!u) throw new HttpError(404, 'Not found');
  u.profile = (await query('SELECT * FROM user_profile WHERE user_id=$1', [id])).rows[0] || null;
  u.roles = (await query('SELECT r.* FROM roles r JOIN user_roles ur ON ur.role_id=r.id WHERE ur.user_id=$1', [id])).rows;
  return u;
};

exports.create = async ({ username, email, password, full_name, role_ids = [] }, actor) => {
  const hash = await bcrypt.hash(password, 10);
  return withTx(async (c) => {
    const u = (await c.query(
      `INSERT INTO users (username,email,password,full_name,status,created_by,created_at)
       VALUES ($1,$2,$3,$4,true,$5,now()) RETURNING id,username,email,full_name,status`,
      [username, email, hash, full_name || null, actor]
    )).rows[0];
    for (const rid of role_ids) await c.query('INSERT INTO user_roles (user_id,role_id) VALUES ($1,$2)', [u.id, rid]);
    return u;
  });
};

exports.update = async (id, body, actor) => {
  const { email, full_name, status, password } = body;
  await withTx(async (c) => {
    const hash = password ? await bcrypt.hash(password, 10) : null;
    const r = await c.query(
      `UPDATE users SET email=COALESCE($1,email), full_name=COALESCE($2,full_name), status=COALESCE($3,status),
              password=COALESCE($4,password), updated_by=$5, updated_at=now() WHERE id=$6`,
      [email, full_name, status, hash, actor, id]
    );
    if (!r.rowCount) throw new HttpError(404, 'Not found');

    const p = {};
    PROFILE_COLS.forEach((k) => { if (body[k] !== undefined) p[k] = body[k]; });
    const cols = Object.keys(p);
    if (!cols.length) return;

    const exists = (await c.query('SELECT 1 FROM user_profile WHERE user_id=$1', [id])).rowCount;
    if (exists) {
      await c.query(
        `UPDATE user_profile SET ${cols.map((k, i) => `${k}=$${i + 1}`).join(',')}, updated_by=$${cols.length + 1}, updated_at=now()
         WHERE user_id=$${cols.length + 2}`,
        [...cols.map((k) => p[k]), actor, id]
      );
    } else {
      if (!p.first_name || !p.last_name) throw new HttpError(400, 'first_name and last_name required to create profile');
      await c.query(
        `INSERT INTO user_profile (user_id,${cols.join(',')},created_by,created_at)
         VALUES ($1,${cols.map((_, i) => `$${i + 2}`).join(',')},$${cols.length + 2},now())`,
        [id, ...cols.map((k) => p[k]), actor]
      );
    }
  });
};

exports.setRoles = async (id, roleIds) => {
  await withTx(async (c) => {
    await c.query('DELETE FROM user_roles WHERE user_id=$1', [id]);
    for (const rid of roleIds) await c.query('INSERT INTO user_roles (user_id,role_id) VALUES ($1,$2)', [id, rid]);
  });
};

exports.remove = async (id, actor) => {
  await query('UPDATE users SET status=false, updated_by=$2, updated_at=now() WHERE id=$1', [id, actor]);
};
