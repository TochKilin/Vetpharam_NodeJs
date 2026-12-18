const BaseController = require('../../core/BaseController');
const createCrudRouter = require('../../core/createCrudRouter');
const service = require('./brands.service');

module.exports = createCrudRouter(new BaseController(service), 'brands');
