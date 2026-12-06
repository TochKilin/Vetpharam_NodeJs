const BaseController = require('../../core/BaseController');
const createCrudRouter = require('../../core/createCrudRouter');
const service = require('./categories.service');

module.exports = createCrudRouter(new BaseController(service), 'categories');
