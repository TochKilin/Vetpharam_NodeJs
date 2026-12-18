const asyncHandler = require('../../utils/asyncHandler');
const service = require('./sales.service');

exports.list = asyncHandler(async (req, res) => res.json(await service.list(req.query)));
exports.get = asyncHandler(async (req, res) => res.json(await service.getById(req.params.id)));
exports.create = asyncHandler(async (req, res) => res.status(201).json(await service.create(req.body, req.user.username)));
exports.voidSale = asyncHandler(async (req, res) => {
  await service.voidSale(req.params.id, req.user.username);
  res.json({ message: 'Sale voided, stock restored' });
});
