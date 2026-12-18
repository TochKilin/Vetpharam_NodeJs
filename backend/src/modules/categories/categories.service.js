const BaseService = require('../../core/BaseService');

module.exports = new BaseService({
  table: 'categories',
  columns: ['code', 'name', 'description', 'status'],
  search: ['code', 'name'],
});
