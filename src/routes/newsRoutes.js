const express = require('express');
const auth = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { getNews } = require('../controllers/newsController');

const router = express.Router();

router.get('/', auth, asyncHandler(getNews));

module.exports = router;
