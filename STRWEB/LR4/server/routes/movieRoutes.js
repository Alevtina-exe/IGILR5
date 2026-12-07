const express = require('express');
const movieController = require('../controllers/movieController');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Публичное чтение, поиск и сортировка
router.get('/', movieController.list);
router.get('/:id', movieController.getOne);

// CRUD — только для администраторов
router.post('/', protect, requireAdmin, movieController.create);
router.put('/:id', protect, requireAdmin, movieController.update);
router.delete('/:id', protect, requireAdmin, movieController.remove);

module.exports = router;