const { query, withTx } = require('../../config/db');
const HttpError = require('../../utils/HttpError');
const { PAYMENT_STATUS, MOVEMENT_TYPE, REFERENCE_TYPE } = require('../../constants');

exports.list = async ({ from, to }) => {
  const { rows } = await query(
    `SELECT * FROM sales WHERE ($1::date IS NULL OR sale_date >= $1::date) AND ($2::date IS NULL OR sale_date < $2::date + 1)
     ORDER BY id DESC LIMIT 200`,
    [from || null, to || null]
  );
  return rows;
};

exports.getById = async (id) => {
  const sale = (await query('SELECT * FROM sales WHERE id=$1', [id])).rows[0];
  if (!sale) throw new HttpError(404, 'Not found');
  sale.items = (await query(
    `SELECT si.*, v.sku, v.package_label, p.name AS product_name, b.batch_number, b.expiry_date
     FROM sale_items si JOIN product_variants v ON v.id=si.variant_id
     JOIN products p ON p.id=v.product_id JOIN stock_batches b ON b.id=si.batch_id
     WHERE si.sale_id=$1 ORDER BY si.id`,
    [id]
  )).rows;
  return sale;
};

/** Create a sale; stock is deducted FEFO (earliest expiry first), expired batches skipped. */
exports.create = async (body, actor) => {
  const { customer_name, customer_phone, discount, payment_method, payment_status, items } = body;
  return withTx(async (c) => {
    const s = (await c.query(
      `INSERT INTO sales (invoice_number,customer_name,customer_phone,discount,payment_method,payment_status,sale_date,total_amount,created_by,created_at)
       VALUES ('INV-'||to_char(now(),'YYYYMMDDHH24MISSMS'),$1,$2,$3,$4,$5,now(),0,$6,now()) RETURNING *`,
      [customer_name || null, customer_phone || null, discount, payment_method, payment_status, actor]
    )).rows[0];

    let total = 0;
    for (const it of items) {
      const v = (await c.query('SELECT * FROM product_variants WHERE id=$1 AND status=true', [it.variant_id])).rows[0];
      if (!v) throw new HttpError(400, `Variant ${it.variant_id} not found`);
      const price = it.unit_price ?? v.selling_price;
      let need = it.quantity;

      const batches = (await c.query(
        `SELECT * FROM stock_batches WHERE variant_id=$1 AND quantity_on_hand>0 AND expiry_date >= CURRENT_DATE
         ORDER BY expiry_date, id FOR UPDATE`,
        [v.id]
      )).rows;

      for (const b of batches) {
        if (need === 0) break;
        const take = Math.min(b.quantity_on_hand, need);
        await c.query('UPDATE stock_batches SET quantity_on_hand=quantity_on_hand-$1, updated_by=$3, updated_at=now() WHERE id=$2',
          [take, b.id, actor]);
        await c.query(
          'INSERT INTO sale_items (sale_id,variant_id,batch_id,quantity,unit_price,subtotal) VALUES ($1,$2,$3,$4,$5,$6)',
          [s.id, v.id, b.id, take, price, take * price]
        );
        await c.query(
          `INSERT INTO stock_movements (variant_id,batch_id,type,quantity,reason,reference_type,reference_id,created_by,created_at)
           VALUES ($1,$2,$3,$4,'Sale',$5,$6,$7,now())`,
          [v.id, b.id, MOVEMENT_TYPE.OUT, take, REFERENCE_TYPE.SALE, s.id, actor]
        );
        total += take * price;
        need -= take;
      }
      if (need > 0) throw new HttpError(400, `Insufficient stock for variant ${v.id} (${v.sku || v.package_label})`);
    }
    total = Math.max(total - discount, 0);
    return (await c.query('UPDATE sales SET total_amount=$1 WHERE id=$2 RETURNING *', [total, s.id])).rows[0];
  });
};

/** Void a sale and restore stock (payment_status = VOIDED) */
exports.voidSale = async (id, actor) =>
  withTx(async (c) => {
    const s = (await c.query('SELECT * FROM sales WHERE id=$1 FOR UPDATE', [id])).rows[0];
    if (!s) throw new HttpError(404, 'Not found');
    if (s.payment_status === PAYMENT_STATUS.VOIDED) throw new HttpError(400, 'Already voided');
    const items = (await c.query('SELECT * FROM sale_items WHERE sale_id=$1', [s.id])).rows;
    for (const it of items) {
      await c.query('UPDATE stock_batches SET quantity_on_hand=quantity_on_hand+$1, updated_by=$3, updated_at=now() WHERE id=$2',
        [it.quantity, it.batch_id, actor]);
      await c.query(
        `INSERT INTO stock_movements (variant_id,batch_id,type,quantity,reason,reference_type,reference_id,created_by,created_at)
         VALUES ($1,$2,$3,$4,'Sale voided',$5,$6,$7,now())`,
        [it.variant_id, it.batch_id, MOVEMENT_TYPE.IN, it.quantity, REFERENCE_TYPE.SALE_VOID, s.id, actor]
      );
    }
    await c.query('UPDATE sales SET payment_status=$2 WHERE id=$1', [s.id, PAYMENT_STATUS.VOIDED]);
  });
