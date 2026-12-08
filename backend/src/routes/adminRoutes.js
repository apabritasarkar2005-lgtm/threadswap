const express = require('express');
const router = express.Router();
const {
  getDashboardKPIs,
  getUsersList,
  toggleUserSuspension,
  getDisputesList,
  createDispute,
  resolveDispute,
  flagListing
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Public or user authenticated dispute creation
router.post('/disputes', protect, createDispute);

// Admin-only management endpoints
router.get('/kpis', protect, adminOnly, getDashboardKPIs);
router.get('/users', protect, adminOnly, getUsersList);
router.put('/users/:id/suspend', protect, adminOnly, toggleUserSuspension);
router.get('/disputes', protect, adminOnly, getDisputesList);
router.put('/disputes/:id/resolve', protect, adminOnly, resolveDispute);
router.put('/listings/:id/flag', protect, adminOnly, flagListing);

module.exports = router;
