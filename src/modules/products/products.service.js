const BaseService = require('../../core/BaseService');

module.exports = new BaseService({
  table: 'products',
  columns: ['category_id', 'code', 'name', 'description', 'display_no', 'requires_cold_storage', 'status'],
  search: ['code', 'name'],
});