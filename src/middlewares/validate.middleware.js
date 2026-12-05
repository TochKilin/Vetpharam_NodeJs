const HttpError = require("../utils/HttpError")

// VAlidate 
module.exports = (schema) => (req, res, next) => {
  const { value, error } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
  if (error) return next(new HttpError(400, error.details.map((d) => d.message).join('; ')));
  req.body = value;
  next();
};