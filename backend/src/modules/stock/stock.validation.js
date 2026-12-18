const Joi = require('joi');

exports.adjust = Joi.object({
  batch_id: Joi.number().integer().positive().required(),
  quantity: Joi.number().integer().invalid(0).required(), // negative = remove stock
  reason: Joi.string().allow('', null),
});
