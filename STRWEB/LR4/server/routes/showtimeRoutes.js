const express = require('express');
const showtimeController = require('../controllers/showtimeController');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Публичное чтение расписания
router.get('/', showtimeController.list);
router.get('/:id', showtimeController.getOne);
// Карта занятости мест (публичная — нужна для выбора места)
router.get('/:id/seats', showtimeController.getSeats);

// CRUD — только для администраторов
router.post('/', protect, requireAdmin, showtimeController.create);
router.put('/:id', protect, requireAdmin, showtimeController.update);
router.delete('/:id', protect, requireAdmin, showtimeController.remove);

module.exports = router;