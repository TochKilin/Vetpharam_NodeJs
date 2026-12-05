const express = require('express');
const { authenticate } = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const controller = require('./auth.controller');
const v = require('./auth.validation');

const router = express.Router();
router.post('/register', validate(v.register), controller.register);
router.post('/login', validate(v.login), controller.login);
router.get('/me', authenticate, controller.me);

module.exports = router;
