const express = require('express');
const { authenticate, authorize } = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const controller = require('./sales.controller');
const v = require('./sales.validation');

const router = express.Router();
router.use(authenticate);
router.get('/', authorize('sales.read'), controller.list);
router.get('/:id', authorize('sales.read'), controller.get);
router.post('/', authorize('sales.create'), validate(v.create), controller.create);
router.post('/:id/void', authorize('sales.update'), controller.voidSale);

module.exports = router;
