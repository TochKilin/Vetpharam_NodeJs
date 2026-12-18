const asyncHandler = require('../../utils/asyncHandler');
const service = require('./purchase-orders.service');

exports.list = asyncHandler(async (req, res) => res.json(await service.list()));
exports.get = asyncHandler(async (req, res) => res.json(await service.getById(req.params.id)));
exports.create = asyncHandler(async (req, res) => res.status(201).json(await service.create(req.body, req.user.username)));
exports.receive = asyncHandler(async (req, res) => {
  await service.receive(Number(req.params.id), req.body, req.user.username);
  res.json({ message: 'Received and stock updated' });
});
exports.cancel = asyncHandler(async (req, res) => {
  await service.cancel(req.params.id, req.user.username);
  res.json({ message: 'Cancelled' });
});
