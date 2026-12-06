const BaseController = require('../../core/BaseController');
const createCrudRouter = require('../../core/createCrudRouter');
const service = require('./permissions.service');

module.exports = createCrudRouter(new BaseController(service), 'permissions');
