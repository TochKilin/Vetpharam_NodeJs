const BaseService = require('../../core/BaseService');

module.exports = new BaseService({
  table: 'permissions',
  columns: ['name', 'description', 'status'],
  search: ['name'],
});
