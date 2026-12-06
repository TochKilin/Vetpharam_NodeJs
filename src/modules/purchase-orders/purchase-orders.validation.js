const Joi = require('joi');

const dateStr = Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).message('date must be YYYY-MM-DD');

exports.create = Joi.object({
  supplier_id: Joi.number().integer().positive().required(),
  order_date: dateStr,
  expected_date: dateStr,
  note: Joi.string().allow('', null),
  items: Joi.array().min(1).items(Joi.object({
    variant_id: Joi.number().integer().positive().required(),
    quantity: Joi.number().integer().min(1).required(),
    unit_cost: Joi.number().min(0).required(),
  })).required(),
});

exports.receive = Joi.object({
  received_date: dateStr,
  batches: Joi.array().min(1).items(Joi.object({
    item_id: Joi.number().integer().positive().required(),
    batch_number: Joi.string().required(),
    expiry_date: dateStr.required(),
    manufacture_date: dateStr,
  })).required(),
});
