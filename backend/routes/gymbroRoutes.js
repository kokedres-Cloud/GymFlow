const express = require('express');
const router = express.Router();
const gymbroController = require('../controllers/gymbroController');

// POST /api/gymbro
router.post('/', gymbroController.ask);

module.exports = router;

