const express = require('express');
const genreController = require('../controllers/genreController');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', genreController.list);
router.post('/', protect, requireAdmin, genreController.create);
router.put('/:id', protect, requireAdmin, genreController.update);
router.delete('/:id', protect, requireAdmin, genreController.remove);

module.exports = router;