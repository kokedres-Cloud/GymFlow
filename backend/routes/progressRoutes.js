const express = require('express');
const auth = require('../middlewares/auth');
const progressController = require('../controllers/progressController');

const router = express.Router();
router.use(auth);
router.get('/', progressController.getAll);
router.post('/', progressController.create);
router.delete('/:id', progressController.remove);

module.exports = router;
