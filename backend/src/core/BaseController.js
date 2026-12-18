const asyncHandler = require('../utils/asyncHandler');

// Thin HTTP layer over a BaseService 
class BaseController {
  constructor(service) {
    this.service = service;
  }

  list = asyncHandler(async (req, res) => res.json(await this.service.list(req.query)));
  get = asyncHandler(async (req, res) => res.json(await this.service.getById(req.params.id)));
  create = asyncHandler(async (req, res) =>
    res.status(201).json(await this.service.create(req.body, req.user.username)));
  update = asyncHandler(async (req, res) =>
    res.json(await this.service.update(req.params.id, req.body, req.user.username)));
  remove = asyncHandler(async (req, res) => {
    await this.service.remove(req.params.id, req.user.username);
    res.status(204).end();
  });
}

module.exports = BaseController;
