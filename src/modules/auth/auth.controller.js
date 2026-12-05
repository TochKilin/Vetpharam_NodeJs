
const asyncHandler = require('../../utils/asyncHandler');
const service = require('./auth.service');

exports.register = asyncHandler(async (req, res) => res.status(201).json(await service.register(req.body)));
exports.login = asyncHandler(async (req, res) => res.json(await service.login(req.body)));
exports.me = asyncHandler(async (req, res) => res.json(await service.me(req.user)));
