const express = require('express');
const ticketController = require('../controllers/ticketController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Все операции с билетами доступны только авторизованным пользователям
router.use(protect);

router.post('/', ticketController.reserve);
router.get('/me', ticketController.getMyTickets);
router.post('/pay', ticketController.pay);
router.get('/:id', ticketController.getOne);
router.delete('/:id', ticketController.release);

module.exports = router;