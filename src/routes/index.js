const router = require('express').Router();

router.use('/auth', require('../modules/auth/auth.routes'));
router.use('/users', require('../modules/users/users.routes'));
router.use('/roles', require('../modules/roles/roles.routes'));
router.use('/permissions', require('../modules/permissions/permissions.routes'));

router.use('/brands', require('../modules/brands/brands.routes'));
router.use('/categories', require('../modules/categories/categories.routes'));
router.use('/suppliers', require('../modules/suppliers/suppliers.routes'));
router.use('/products', require('../modules/products/products.routes'));
router.use('/variants', require('../modules/variants/variants.routes'));

router.use('/purchase-orders', require('../modules/purchase-orders/purchase-orders.routes'));
router.use('/sales', require('../modules/sales/sales.routes'));
router.use('/stock', require('../modules/stock/stock.routes'));

module.exports = router;