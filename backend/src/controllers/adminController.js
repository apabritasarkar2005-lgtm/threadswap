const store = require('../services/store');

async function getDashboardKPIs(req, res) {
  try {
    const analytics = await store.getPlatformAnalytics();
    res.status(200).json({ success: true, ...analytics });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve analytics.' });
  }
}

async function getUsersList(req, res) {
  try {
    const users = await store.getAllUsers();
    res.status(200).json({ success: true, count: users.length, users });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve users.' });
  }
}

async function toggleUserSuspension(req, res) {
  try {
    const { id } = req.params;
    const user = await store.findUserById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot suspend an admin account.' });
    }

    const updated = await store.updateUser(id, { isSuspended: !user.isSuspended });
    res.status(200).json({
      success: true,
      message: `User account has been ${updated.isSuspended ? 'suspended' : 'reactivated'}.`,
      user: updated
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to toggle user status.' });
  }
}

async function getDisputesList(req, res) {
  try {
    const disputes = await store.getAllDisputes();
    res.status(200).json({ success: true, count: disputes.length, disputes });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve disputes.' });
  }
}

async function createDispute(req, res) {
  try {
    const { swapRequestId, reason, details } = req.body;
    const swap = await store.getSwapRequestById(swapRequestId);

    if (!swap) {
      return res.status(404).json({ success: false, message: 'Swap request not found.' });
    }

    const reqId = swap.requester?._id || swap.requester;
    const ownId = swap.owner?._id || swap.owner;
    const reportedUserId = String(reqId) === String(req.user._id) ? ownId : reqId;

    const newDispute = await store.createDispute({
      swapRequestId,
      reportedBy: req.user._id,
      reportedUser: reportedUserId,
      reason,
      details
    });

    res.status(201).json({ success: true, dispute: newDispute });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create dispute report.' });
  }
}

async function resolveDispute(req, res) {
  try {
    const { status, adminNotes, resolution } = req.body;
    const updated = await store.updateDispute(req.params.id, {
      status,
      adminNotes,
      resolution
    });

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Dispute not found.' });
    }

    res.status(200).json({ success: true, dispute: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update dispute.' });
  }
}

async function flagListing(req, res) {
  try {
    const { isFlagged, status } = req.body;
    const updated = await store.updateListing(req.params.id, {
      isFlagged: isFlagged !== undefined ? isFlagged : true,
      ...(status && { status })
    });

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }

    res.status(200).json({
      success: true,
      message: `Listing moderation status updated.`,
      listing: updated
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to moderate listing.' });
  }
}

module.exports = {
  getDashboardKPIs,
  getUsersList,
  toggleUserSuspension,
  getDisputesList,
  createDispute,
  resolveDispute,
  flagListing
};
