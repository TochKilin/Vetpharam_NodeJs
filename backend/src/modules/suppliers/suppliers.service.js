const BaseService = require('../../core/BaseService');

module.exports = new BaseService({
  table: 'suppliers',
  columns: ['name', 'phone', 'phone2', 'email', 'address', 'status'],
  search: ['name', 'phone'],
});
