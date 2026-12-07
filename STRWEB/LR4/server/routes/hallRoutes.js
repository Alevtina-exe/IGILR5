const express = require('express');
const hallController = require('../controllers/hallController');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', hallController.list);
router.get('/:id', hallController.getOne);
router.post('/', protect, requireAdmin, hallController.create);
router.put('/:id', protect, requireAdmin, hallController.update);
router.delete('/:id', protect, requireAdmin, hallController.remove);

module.exports = router;