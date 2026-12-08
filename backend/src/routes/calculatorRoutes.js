const express = require('express');
const router = express.Router();
const {
  estimateValue,
  compareItems,
  getFairMatches
} = require('../controllers/calculatorController');

router.post('/estimate', estimateValue);
router.post('/compare', compareItems);
router.get('/fair-matches', getFairMatches);

module.exports = router;
