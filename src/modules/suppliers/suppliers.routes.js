const BaseController = require('../../core/BaseController');
const createCrudRouter = require('../../core/createCrudRouter');
const service = require('./suppliers.service');

module.exports = createCrudRouter(new BaseController(service), 'suppliers');
