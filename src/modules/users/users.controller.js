const asyncHandler = require('../../utils/asyncHandler');
const service = require('./users.service');

exports.list = asyncHandler(async (req, res) => res.json(await service.list()));
exports.get = asyncHandler(async (req, res) => res.json(await service.getById(req.params.id)));
exports.create = asyncHandler(async (req, res) => res.status(201).json(await service.create(req.body, req.user.username)));
exports.update = asyncHandler(async (req, res) => {
  await service.update(req.params.id, req.body, req.user.username);
  res.json({ message: 'Updated' });
});
exports.setRoles = asyncHandler(async (req, res) => {
  await service.setRoles(req.params.id, req.body.role_ids);
  res.json({ message: 'Roles updated' });
});
exports.remove = asyncHandler(async (req, res) => {
  await service.remove(req.params.id, req.user.username);
  res.status(204).end();
});
