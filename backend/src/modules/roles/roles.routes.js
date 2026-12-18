const createCrudRouter = require('../../core/createCrudRouter');
const { authorize } = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const controller = require('./roles.controller');
const v = require('./roles.validation');

const router = createCrudRouter(controller, 'roles');
router.get('/:id/permissions', authorize('roles.read'), controller.getPermissions);
router.put('/:id/permissions', authorize('roles.update'), validate(v.setPermissions), controller.setPermissions);

module.exports = router;
