const express = require('express');
const router = express.Router();
const { getSwapMessages, sendMessage } = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

router.get('/:swapId', protect, getSwapMessages);
router.post('/:swapId', protect, sendMessage);

module.exports = router;
