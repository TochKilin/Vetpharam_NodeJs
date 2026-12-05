const Joi = require("joi");
const Jio = require("joi");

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
