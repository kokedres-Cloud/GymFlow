const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const gymbroController = require('../controllers/gymbroController');

const gymbroLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Has alcanzado el límite temporal de consultas. Espera unos minutos e inténtalo nuevamente.',
  },
});

// POST /api/gymbro
router.post('/', gymbroLimiter, gymbroController.ask);

module.exports = router;

