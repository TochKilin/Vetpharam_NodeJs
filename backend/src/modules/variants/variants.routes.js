const createCrudRouter = require('../../core/createCrudRouter');
const { authorize } = require('../../middlewares/auth.middleware');
const controller = require('./variants.controller');

const router = createCrudRouter(controller, 'products');
router.get('/:id/price-history', authorize('products.read'), controller.priceHistory);

module.exports = router;
