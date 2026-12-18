const express = require('express');
const { student } = require('../controller/user.controller');
const router = express.Router();

router.get('/student', student);

module.exports = router;