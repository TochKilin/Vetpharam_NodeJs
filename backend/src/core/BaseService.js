const { query } = require('../config/db');
const HttpError = require('../utils/HttpError');

const DEFAULT_AUDIT = { createdBy: 'created_by', createdAt: 'created_at', updatedBy: 'updated_by', updatedAt: 'updated_at' };

// Generic table service
class BaseService {
  constructor({ table, columns, search = [], hasStatus = true, orderBy = 'id', audit = {} }) {
    this.table = table;
    this.columns = columns;
    this.search = search;
    this.hasStatus = hasStatus;
    this.orderBy = orderBy;
    this.audit = { ...DEFAULT_AUDIT, ...audit };
  }

  pick(data) {
    const out = {};
    this.columns.forEach((c) => { if (data[c] !== undefined) out[c] = data[c]; });
    return out;
  }

  async list({ page, limit, q, status } = {}) {
    page = Math.max(parseInt(page) || 1, 1);
    limit = Math.min(parseInt(limit) || 20, 200);
    const params = [];
    const conds = [];
    if (q && this.search.length) {
      params.push(`%${q}%`);
      conds.push('(' + this.search.map((c) => `${c}::text ILIKE $${params.length}`).join(' OR ') + ')');
    }
    if (this.hasStatus && status !== undefined) {
      params.push(status === 'true');
      conds.push(`status = $${params.length}`);
    }
    const where = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
    const total = (await query(`SELECT COUNT(*)::int AS n FROM ${this.table} ${where}`, params)).rows[0].n;
    params.push(limit, (page - 1) * limit);
    const { rows } = await query(
      `SELECT * FROM ${this.table} ${where} ORDER BY ${this.orderBy} DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    return { data: rows, page, limit, total };
  }

  async getById(id) {
    const { rows } = await query(`SELECT * FROM ${this.table} WHERE id=$1`, [id]);
    if (!rows[0]) throw new HttpError(404, 'Not found');
    return rows[0];
  }

  async create(body, username) {
    const data = this.pick(body);
    if (this.hasStatus && data.status === undefined) data.status = true;
    data[this.audit.createdBy] = username;
    data[this.audit.createdAt] = new Date();
    const cols = Object.keys(data);
    const { rows } = await query(
      `INSERT INTO ${this.table} (${cols.join(',')}) VALUES (${cols.map((_, i) => `$${i + 1}`).join(',')}) RETURNING *`,
      cols.map((c) => data[c])
    );
    return rows[0];
  }

  async update(id, body, username) {
    const data = this.pick(body);
    if (!Object.keys(data).length) throw new HttpError(400, 'No valid fields');
    data[this.audit.updatedBy] = username;
    data[this.audit.updatedAt] = new Date();
    const cols = Object.keys(data);
    const { rows } = await query(
      `UPDATE ${this.table} SET ${cols.map((c, i) => `${c}=$${i + 1}`).join(',')} WHERE id=$${cols.length + 1} RETURNING *`,
      [...cols.map((c) => data[c]), id]
    );
    if (!rows[0]) throw new HttpError(404, 'Not found');
    return rows[0];
  }

  /** Soft delete (status=false) when the table has a status column, otherwise hard delete */
  async remove(id, username) {
    const r = this.hasStatus
      ? await query(
          `UPDATE ${this.table} SET status=false, ${this.audit.updatedBy}=$2, ${this.audit.updatedAt}=now() WHERE id=$1`,
          [id, username]
        )
      : await query(`DELETE FROM ${this.table} WHERE id=$1`, [id]);
    if (!r.rowCount) throw new HttpError(404, 'Not found');
  }
}

module.exports = BaseService;
