const express = require('express');
const { authenticate, authorize } = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const controller = require('./stock.controller');
const v = require('./stock.validation');

const router = express.Router();
router.use(authenticate);
router.get('/summary', authorize('stock.read'), controller.summary);
router.get('/low', authorize('stock.read'), controller.low);
router.get('/expiring', authorize('stock.read'), controller.expiring);
router.get('/batches', authorize('stock.read'), controller.batches);
router.get('/movements', authorize('stock.read'), controller.movements);
router.post('/adjust', authorize('stock.update'), validate(v.adjust), controller.adjust);

module.exports = router;
