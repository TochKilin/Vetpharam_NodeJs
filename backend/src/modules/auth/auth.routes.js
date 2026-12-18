const express = require('express');
const { authenticate } = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const uploadProfilePhoto = require('../../middlewares/profileUpload.middleware');
const controller = require('./auth.controller');
const v = require('./auth.validation');

const router = express.Router();
router.post('/register', validate(v.register), controller.register);
router.post('/login', validate(v.login), controller.login);
router.post('/forgot-password', validate(v.forgotPassword), controller.forgotPassword);
router.post('/reset-password', validate(v.resetPassword), controller.resetPassword);
router.post('/change-password', authenticate, validate(v.changePassword), controller.changePassword);
router.get('/me', authenticate, controller.me);
router.put('/profile', authenticate, uploadProfilePhoto, validate(v.profile), controller.updateProfile);

module.exports = router;
