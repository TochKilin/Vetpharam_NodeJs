const BaseService = require('../../core/BaseService');

module.exports = new BaseService({
  table: 'brands',
  columns: ['code', 'name', 'description', 'status'],
  search: ['code', 'name'],
  audit: { createdBy: 'create_by', updatedBy: 'update_by', updatedAt: 'update_at' },
});
