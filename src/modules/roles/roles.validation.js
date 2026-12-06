const Joi = require('joi');

exports.setPermissions = Joi.object({
  permission_ids: Joi.array().items(Joi.number().integer().positive()).required(),
});
