const express = require('express');
const aiController = require('../controllers/aiController');

const router = express.Router();

router.post('/recommend', aiController.recommend);
router.post('/analyze-emotion', aiController.analyzeEmotion);

module.exports = router;