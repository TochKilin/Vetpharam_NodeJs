const express = require('express');
const { authenticate, authorize } = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const controller = require('./users.controller');
const v = require('./users.validation');

const router = express.Router();
router.use(authenticate);
router.get('/', authorize('users.read'), controller.list);
router.get('/:id', authorize('users.read'), controller.get);
router.post('/', authorize('users.create'), validate(v.create), controller.create);
router.put('/:id', authorize('users.update'), validate(v.update), controller.update);
router.put('/:id/roles', authorize('users.update'), validate(v.setRoles), controller.setRoles);
router.delete('/:id', authorize('users.delete'), controller.remove);

module.exports = router;
