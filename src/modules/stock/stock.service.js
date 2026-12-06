const { query, withTx } = require('../../config/db');
const HttpError = require('../../utils/HttpError');
const { MOVEMENT_TYPE, REFERENCE_TYPE } = require('../../constants');

exports.summary = async () =>
  (await query(
    `SELECT v.id AS variant_id, p.name AS product, v.package_label, v.sku, v.reorder_level,
            COALESCE(SUM(b.quantity_on_hand) FILTER (WHERE b.expiry_date >= CURRENT_DATE),0)::int AS available,
            COALESCE(SUM(b.quantity_on_hand) FILTER (WHERE b.expiry_date < CURRENT_DATE),0)::int AS expired
     FROM product_variants v JOIN products p ON p.id=v.product_id
     LEFT JOIN stock_batches b ON b.variant_id=v.id
     WHERE v.status=true GROUP BY v.id,p.name ORDER BY p.name`
  )).rows;

exports.low = async () =>
  (await query(
    `SELECT v.id, p.name AS product, v.package_label, v.sku, v.reorder_level,
            COALESCE(SUM(b.quantity_on_hand) FILTER (WHERE b.expiry_date >= CURRENT_DATE),0)::int AS available
     FROM product_variants v JOIN products p ON p.id=v.product_id
     LEFT JOIN stock_batches b ON b.variant_id=v.id
     WHERE v.status=true GROUP BY v.id,p.name
     HAVING COALESCE(SUM(b.quantity_on_hand) FILTER (WHERE b.expiry_date >= CURRENT_DATE),0) <= COALESCE(v.reorder_level,0)`
  )).rows;

exports.expiring = async (days) =>
  (await query(
    `SELECT b.*, p.name AS product, v.package_label FROM stock_batches b
     JOIN product_variants v ON v.id=b.variant_id JOIN products p ON p.id=v.product_id
     WHERE b.quantity_on_hand>0 AND b.expiry_date <= CURRENT_DATE + $1::int
     ORDER BY b.expiry_date`,
    [parseInt(days) || 90]
  )).rows;

exports.batches = async (variantId) =>
  (await query(
    'SELECT * FROM stock_batches WHERE ($1::bigint IS NULL OR variant_id=$1) ORDER BY expiry_date, id',
    [variantId || null]
  )).rows;

exports.movements = async (variantId) =>
  (await query(
    'SELECT * FROM stock_movements WHERE ($1::bigint IS NULL OR variant_id=$1) ORDER BY id DESC LIMIT 500',
    [variantId || null]
  )).rows;

exports.adjust = async ({ batch_id, quantity, reason }, actor) =>
  withTx(async (c) => {
    const b = (await c.query('SELECT * FROM stock_batches WHERE id=$1 FOR UPDATE', [batch_id])).rows[0];
    if (!b) throw new HttpError(404, 'Batch not found');
    if (b.quantity_on_hand + quantity < 0) throw new HttpError(400, 'Resulting quantity would be negative');
    await c.query('UPDATE stock_batches SET quantity_on_hand=quantity_on_hand+$1, updated_by=$3, updated_at=now() WHERE id=$2',
      [quantity, batch_id, actor]);
    await c.query(
      `INSERT INTO stock_movements (variant_id,batch_id,type,quantity,reason,reference_type,created_by,created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,now())`,
      [b.variant_id, batch_id, MOVEMENT_TYPE.ADJUST, quantity, reason || null, REFERENCE_TYPE.MANUAL, actor]
    );
  });
