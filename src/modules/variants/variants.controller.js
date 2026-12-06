const BaseController = require('../../core/BaseController');
const asyncHandler = require('../../utils/asyncHandler');
const service = require('./variants.service');

class VariantsController extends BaseController {
  priceHistory = asyncHandler(async (req, res) => res.json(await service.priceHistory(req.params.id)));
}

module.exports = new VariantsController(service);
