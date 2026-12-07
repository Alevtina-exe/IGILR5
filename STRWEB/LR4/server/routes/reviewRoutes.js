const express = require('express');
const reviewController = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Просмотр отзывов доступен всем
router.get('/', reviewController.list);

// Создание/редактирование/удаление — только авторизованные
router.post('/', protect, reviewController.create);
router.put('/:id', protect, reviewController.update);
router.delete('/:id', protect, reviewController.remove);

module.exports = router;