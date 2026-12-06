const BaseService = require('../../core/BaseService');
const { query, withTx } = require('../../config/db');

class RolesService extends BaseService {
  constructor() {
    super({ table: 'roles', columns: ['name', 'description', 'status'], search: ['name'] });
  }

  async getPermissions(roleId) {
    const { rows } = await query(
      'SELECT p.* FROM permissions p JOIN role_permissions rp ON rp.permission_id=p.id WHERE rp.role_id=$1',
      [roleId]
    );
    return rows;
  }

  // role_permissions has both roled_id (typo) and role_id, both NOT NULL -> fill both
  async setPermissions(roleId, permissionIds) {
    await withTx(async (c) => {
      await c.query('DELETE FROM role_permissions WHERE role_id=$1', [roleId]);
      for (const pid of permissionIds) {
        await c.query('INSERT INTO role_permissions (roled_id,role_id,permission_id) VALUES ($1,$1,$2)', [roleId, pid]);
      }
    });
  }
}

module.exports = new RolesService();
