const Joi = require('joi');

exports.create = Joi.object({
  username: Joi.string().trim().min(3).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  full_name: Joi.string().allow('', null),
  role_ids: Joi.array().items(Joi.number().integer().positive()).default([]),
});

exports.update = Joi.object({
  email: Joi.string().email(),
  password: Joi.string().min(6),
  full_name: Joi.string().allow('', null),
  status: Joi.boolean(),
  first_name: Joi.string(),
  last_name: Joi.string(),
  gender: Joi.string().allow('', null),
  phone: Joi.string().allow('', null),
  address: Joi.string().allow('', null),
  avatar_url: Joi.string().allow('', null),
  data_of_birth: Joi.string().allow(null),
});

exports.setRoles = Joi.object({
  role_ids: Joi.array().items(Joi.number().integer().positive()).required(),
});
