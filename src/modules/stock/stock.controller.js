const asyncHandler = require('../../utils/asyncHandler');
const service = require('./stock.service');

exports.summary = asyncHandler(async (req, res) => res.json(await service.summary()));
exports.low = asyncHandler(async (req, res) => res.json(await service.low()));
exports.expiring = asyncHandler(async (req, res) => res.json(await service.expiring(req.query.days)));
exports.batches = asyncHandler(async (req, res) => res.json(await service.batches(req.query.variant_id)));
exports.movements = asyncHandler(async (req, res) => res.json(await service.movements(req.query.variant_id)));
exports.adjust = asyncHandler(async (req, res) => {
  await service.adjust(req.body, req.user.username);
  res.json({ message: 'Adjusted' });
});
