const BaseService = require('../../core/BaseService');
const { query, withTx } = require('../../config/db');
const HttpError = require('../../utils/HttpError');

const COLUMNS = ['product_id', 'sku', 'unit', 'package_label', 'package_size', 'cost_price', 'selling_price', 'reorder_level', 'status'];

class VariantsService extends BaseService {
  constructor() {
    super({ table: 'product_variants', columns: COLUMNS, search: ['sku', 'package_label'] });
  }

  async create(body, username) {
    return withTx(async (c) => {
      const data = this.pick(body);
      if (data.status === undefined) data.status = true;
      data.created_by = username;
      data.created_at = new Date();
      const keys = Object.keys(data);
      const v = (await c.query(
        `INSERT INTO product_variants (${keys.join(',')}) VALUES (${keys.map((_, i) => `$${i + 1}`).join(',')}) RETURNING *`,
        keys.map((k) => data[k])
      )).rows[0];
      await c.query(
        'INSERT INTO price_histories (variant_id,price,effective_from,created_at) VALUES ($1,$2,CURRENT_DATE,now())',
        [v.id, v.selling_price]
      );
      return v;
    });
  }

  // When selling_price changes: close the open price_history row and open a new one
  async update(id, body, username) {
    return withTx(async (c) => {
      const old = (await c.query('SELECT * FROM product_variants WHERE id=$1 FOR UPDATE', [id])).rows[0];
      if (!old) throw new HttpError(404, 'Not found');
      const data = this.pick(body);
      if (!Object.keys(data).length) throw new HttpError(400, 'No valid fields');
      data.updated_by = username;
      data.updated_at = new Date();
      const keys = Object.keys(data);
      const upd = (await c.query(
        `UPDATE product_variants SET ${keys.map((k, i) => `${k}=$${i + 1}`).join(',')} WHERE id=$${keys.length + 1} RETURNING *`,
        [...keys.map((k) => data[k]), id]
      )).rows[0];
      if (body.selling_price !== undefined && Number(old.selling_price) !== Number(upd.selling_price)) {
        await c.query('UPDATE price_histories SET effective_to=CURRENT_DATE WHERE variant_id=$1 AND effective_to IS NULL', [id]);
        await c.query(
          'INSERT INTO price_histories (variant_id,price,effective_from,created_at) VALUES ($1,$2,CURRENT_DATE,now())',
          [id, upd.selling_price]
        );
      }
      return upd;
    });
  }

  async priceHistory(variantId) {
    const { rows } = await query(
      'SELECT * FROM price_histories WHERE variant_id=$1 ORDER BY effective_from DESC, id DESC', [variantId]);
    return rows;
  }
}

module.exports = new VariantsService();
