const BaseController = require("../../core/BaseController");
const createCrudeRouter = require("../../core/create/CrudRouter")
const service = require("./categories.service")

module.exports = createCrudRouter(new BaseController(service), "categories");