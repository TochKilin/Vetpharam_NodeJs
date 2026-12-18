const Joi = require('joi');
const Jio = require('joi');

exports.register = Joi.object({
  username: Joi.string().trim().min(3).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(100).required(),
  full_name: Joi.string().allow('', null),
  first_name: Joi.string().allow('', null),
  last_name: Joi.string().allow('', null),
  phone: Joi.string().allow('', null),
});

exports.login = Joi.object({
  username: Joi.string().required(),
  password: Joi.string().required(),
});

exports.changePassword = Joi.object({
  current_password: Joi.string().required(),
  new_password: Joi.string().min(6).max(100).required(),
});

exports.forgotPassword = Joi.object({
  email: Joi.string().email().required(),
});

exports.resetPassword = Joi.object({
  token: Joi.string().hex().length(64).required(),
  new_password: Joi.string().min(6).max(100).required(),
});

exports.profile = Joi.object({
  email: Joi.string().email(),
  full_name: Joi.string().trim().max(120).allow('', null),
  first_name: Joi.string().trim().max(80).allow('', null),
  last_name: Joi.string().trim().max(80).allow('', null),
  phone: Joi.string().trim().max(40).allow('', null),
  avatar_url: Joi.string()
    .uri({ scheme: ['http', 'https'] })
    .allow('', null),
}).min(1);
