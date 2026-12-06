const BaseController = require('../../core/BaseController');
const asyncHandler = require('../../utils/asyncHandler');
const service = require('./roles.service');

class RolesController extends BaseController {
  getPermissions = asyncHandler(async (req, res) => res.json(await service.getPermissions(req.params.id)));
  setPermissions = asyncHandler(async (req, res) => {
    await service.setPermissions(req.params.id, req.body.permission_ids);
    res.json({ message: 'Permissions updated' });
  });
}

module.exports = new RolesController(service);
