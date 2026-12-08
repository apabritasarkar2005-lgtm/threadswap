const express = require('express');
const router = express.Router();
const {
  createSwap,
  getUserSwaps,
  getSwapDetails,
  updateSwapStatus,
  confirmAgreement,
  updateCourierTracking
} = require('../controllers/swapController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createSwap);
router.get('/my-swaps', protect, getUserSwaps);
router.get('/:id', protect, getSwapDetails);
router.put('/:id/status', protect, updateSwapStatus);
router.put('/:id/confirm', protect, confirmAgreement);
router.put('/:id/courier', protect, updateCourierTracking);

module.exports = router;
