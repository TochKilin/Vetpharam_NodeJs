const express = require('express');
const { authenticate, authorize } = require('../middlewares/auth.middleware');


// Standard REST routes for a controlle
module.exports = (controller, perm) => {
  const router = express.Router();
  router.use(authenticate);
  router.get('/', authorize(`${perm}.read`), controller.list);
  router.get('/:id', authorize(`${perm}.read`), controller.get);
  router.post('/', authorize(`${perm}.create`), controller.create);
  router.put('/:id', authorize(`${perm}.update`), controller.update);
  router.delete('/:id', authorize(`${perm}.delete`), controller.remove);
  return router;
};
