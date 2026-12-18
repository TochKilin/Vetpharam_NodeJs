const { query, withTx } = require('../../config/db');
const HttpError = require('../../utils/HttpError');
const { PO_STATUS, MOVEMENT_TYPE, REFERENCE_TYPE } = require('../../constants');

exports.list = async () => {
  const { rows } = await query(
    `SELECT po.*, s.name AS supplier_name FROM purchase_orders po
     LEFT JOIN suppliers s ON s.id=po.supplier_id ORDER BY po.id DESC`
  );
  return rows;
};

exports.getById = async (id) => {
  const po = (await query('SELECT * FROM purchase_orders WHERE id=$1', [id])).rows[0];
  if (!po) throw new HttpError(404, 'Not found');
  po.items = (await query('SELECT * FROM purchase_order_items WHERE purchase_order_id=$1 ORDER BY id', [id])).rows;
  return po;
};

exports.create = async ({ supplier_id, order_date, expected_date, note, items }, actor) =>
  withTx(async (c) => {
    const total = items.reduce((s, i) => s + i.quantity * i.unit_cost, 0);
    const po = (await c.query(
      `INSERT INTO purchase_orders (po_number,supplier_id,order_date,expected_date,status,total_amount,note,created_by,created_at)
       VALUES ('PO-'||to_char(now(),'YYYYMMDDHH24MISSMS'),$1,COALESCE($2::date,CURRENT_DATE),$3,$4,$5,$6,$7,now()) RETURNING *`,
      [supplier_id, order_date || null, expected_date || null, PO_STATUS.PENDING, total, note || null, actor]
    )).rows[0];
    for (const i of items) {
      await c.query(
        'INSERT INTO purchase_order_items (purchase_order_id,variant_id,quantity,unit_cost,subtotal) VALUES ($1,$2,$3,$4,$5)',
        [po.id, i.variant_id, i.quantity, i.unit_cost, i.quantity * i.unit_cost]
      );
    }
    return po;
  });

/** Receive goods: PO items carry no batch info, so batches come from the request. */
exports.receive = async (id, { received_date, batches }, actor) =>
  withTx(async (c) => {
    const po = (await c.query('SELECT * FROM purchase_orders WHERE id=$1 FOR UPDATE', [id])).rows[0];
    if (!po) throw new HttpError(404, 'Not found');
    if (po.status !== PO_STATUS.PENDING) throw new HttpError(400, `PO already ${po.status}`);

    const items = (await c.query('SELECT * FROM purchase_order_items WHERE purchase_order_id=$1', [po.id])).rows;
    for (const it of items) {
      const b = batches.find((x) => Number(x.item_id) === it.id);
      if (!b) throw new HttpError(400, `Batch info missing for item ${it.id}`);
      const batch = (await c.query(
        `INSERT INTO stock_batches (batch_number,variant_id,supplier_id,cost_price,expiry_date,manufacture_date,
            quantity_on_hand,quantity_received,received_date,created_by,created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$7,COALESCE($8::date,CURRENT_DATE),$9,now()) RETURNING id`,
        [b.batch_number, it.variant_id, po.supplier_id, it.unit_cost, b.expiry_date, b.manufacture_date || null,
         it.quantity, received_date || null, actor]
      )).rows[0];
      await c.query(
        `INSERT INTO stock_movements (variant_id,batch_id,type,quantity,reason,reference_type,reference_id,created_by,created_at)
         VALUES ($1,$2,$3,$4,'Purchase order received',$5,$6,$7,now())`,
        [it.variant_id, batch.id, MOVEMENT_TYPE.IN, it.quantity, REFERENCE_TYPE.PURCHASE_ORDER, po.id, actor]
      );
    }
    await c.query('UPDATE purchase_orders SET status=$2, updated_by=$3, updated_at=now() WHERE id=$1',
      [po.id, PO_STATUS.RECEIVED, actor]);
  });

exports.cancel = async (id, actor) => {
  const { rowCount } = await query(
    'UPDATE purchase_orders SET status=$2, updated_by=$3, updated_at=now() WHERE id=$1 AND status=$4',
    [id, PO_STATUS.CANCELLED, actor, PO_STATUS.PENDING]
  );
  if (!rowCount) throw new HttpError(400, 'Only pending orders can be cancelled');
};
