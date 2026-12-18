const Joi = require('joi');

exports.create = Joi.object({
  customer_name: Joi.string().allow('', null),
  customer_phone: Joi.string().allow('', null),
  discount: Joi.number().min(0).default(0),
  payment_method: Joi.string().default('CASH'),
  payment_status: Joi.string().default('PAID'),
  items: Joi.array().min(1).items(Joi.object({
    variant_id: Joi.number().integer().positive().required(),
    quantity: Joi.number().integer().min(1).required(),
    unit_price: Joi.number().min(0),
  })).required(),
});
