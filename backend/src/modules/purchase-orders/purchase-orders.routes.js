const express = require('express');
const { authenticate, authorize } = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const controller = require('./purchase-orders.controller');
const v = require('./purchase-orders.validation');

const router = express.Router();
router.use(authenticate);
router.get('/', authorize('purchase_orders.read'), controller.list);
router.get('/:id', authorize('purchase_orders.read'), controller.get);
router.post('/', authorize('purchase_orders.create'), validate(v.create), controller.create);
router.post('/:id/receive', authorize('purchase_orders.update'), validate(v.receive), controller.receive);
router.post('/:id/cancel', authorize('purchase_orders.update'), controller.cancel);

module.exports = router;
