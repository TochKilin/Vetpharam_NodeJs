const BaseController = require("../../core/BaseController");
const createCrudRouter = require("../../core/createCrudRouter");
const service = require('./products.service');

module.exports = createCrudRouter(new BaseController(service), "products");