const asyncHandler = require('../../utils/asyncHandler');
const service = require('./auth.service');
const fs = require('fs');

exports.register = asyncHandler(async (req, res) => res.status(201).json(await service.register(req.body)));
exports.login = asyncHandler(async (req, res) => res.json(await service.login(req.body)));
exports.me = asyncHandler(async (req, res) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.json(await service.me(req.user));
});

exports.changePassword = asyncHandler(async (req, res) =>
  res.json(await service.changePassword(req.user.id, req.user.username, req.body))
);

exports.forgotPassword = asyncHandler(async (req, res) => res.json(await service.forgotPassword(req.body.email)));

exports.resetPassword = asyncHandler(async (req, res) => res.json(await service.resetPassword(req.body)));

exports.updateProfile = asyncHandler(async (req, res) => {
  const profile = { ...req.body };
  if (req.file) profile.avatar_url = `/uploads/profile/${req.file.filename}`;

  try {
    res.json(await service.updateProfile(req.user, profile));
  } catch (error) {
    if (req.file) await fs.promises.unlink(req.file.path).catch(() => {});
    throw error;
  }
});
