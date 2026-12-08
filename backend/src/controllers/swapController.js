const store = require('../services/store');
const { compareSwapFairness } = require('../services/valueCalculator');

async function createSwap(req, res) {
  try {
    const { targetListingId, offeredListingId, requesterNote, exchangeMethod, meetupLocation } = req.body;

    if (!targetListingId || !offeredListingId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both the target listing and your offered listing.'
      });
    }

    const targetListing = await store.getListingById(targetListingId);
    const offeredListing = await store.getListingById(offeredListingId);

    if (!targetListing || !offeredListing) {
      return res.status(404).json({ success: false, message: 'One or both clothing listings were not found.' });
    }

    const targetOwnerId = targetListing.owner?._id || targetListing.owner;
    const offeredOwnerId = offeredListing.owner?._id || offeredListing.owner;

    if (String(offeredOwnerId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'You can only offer items you own.' });
    }

    if (String(targetOwnerId) === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'You cannot swap with your own listing.' });
    }

    if (targetListing.status !== 'available' || offeredListing.status !== 'available') {
      return res.status(400).json({ success: false, message: 'One of the items is no longer available for swapping.' });
    }

    // Calculate fairness comparison
    const fairness = compareSwapFairness(targetListing.estimatedValue, offeredListing.estimatedValue);

    const swapRequest = await store.createSwapRequest({
      requester: req.user._id,
      owner: targetOwnerId,
      targetListing: targetListingId,
      offeredListing: offeredListingId,
      status: 'pending',
      requesterNote: requesterNote || '',
      fairnessComparison: {
        targetValue: targetListing.estimatedValue,
        offeredValue: offeredListing.estimatedValue,
        difference: fairness.difference,
        fairnessVerdict: fairness.fairnessVerdict
      },
      exchangeMethod: exchangeMethod || 'local_meetup',
      meetupLocation: meetupLocation || 'Public safe exchange point',
      agreementConfirmed: {
        requesterConfirmed: false,
        ownerConfirmed: false,
        confirmedAt: null
      }
    });

    // Also send an initial welcome/proposal message to the chat thread
    await store.createMessage({
      swapRequestId: swapRequest._id,
      sender: req.user._id,
      content: requesterNote || `Swap proposal initiated for "${targetListing.title}" in exchange for "${offeredListing.title}".`,
      messageType: 'counter_offer',
      metadata: {
        targetValue: targetListing.estimatedValue,
        offeredValue: offeredListing.estimatedValue,
        verdict: fairness.fairnessVerdict
      }
    });

    res.status(201).json({
      success: true,
      swapRequest
    });
  } catch (error) {
    console.error('Create swap error:', error);
    res.status(500).json({ success: false, message: 'Failed to initiate swap request.' });
  }
}

async function getUserSwaps(req, res) {
  try {
    const swaps = await store.getSwapRequestsForUser(req.user._id);
    const incoming = swaps.filter(s => String(s.owner?._id || s.owner) === String(req.user._id));
    const outgoing = swaps.filter(s => String(s.requester?._id || s.requester) === String(req.user._id));

    res.status(200).json({
      success: true,
      count: swaps.length,
      swaps,
      incoming,
      outgoing
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve swap requests.' });
  }
}

async function getSwapDetails(req, res) {
  try {
    const swap = await store.getSwapRequestById(req.params.id);
    if (!swap) {
      return res.status(404).json({ success: false, message: 'Swap request not found.' });
    }

    const reqId = swap.requester?._id || swap.requester;
    const ownId = swap.owner?._id || swap.owner;

    if (String(reqId) !== String(req.user._id) && String(ownId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized to view this swap details.' });
    }

    res.status(200).json({ success: true, swap });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve swap details.' });
  }
}

async function updateSwapStatus(req, res) {
  try {
    const { status, exchangeMethod, meetupLocation } = req.body;
    const swap = await store.getSwapRequestById(req.params.id);

    if (!swap) {
      return res.status(404).json({ success: false, message: 'Swap request not found.' });
    }

    const reqId = swap.requester?._id || swap.requester;
    const ownId = swap.owner?._id || swap.owner;
    const isParticipant = String(reqId) === String(req.user._id) || String(ownId) === String(req.user._id);

    if (!isParticipant && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    // Only owner can accept / reject initial pending request
    if (swap.status === 'pending' && ['accepted', 'rejected'].includes(status)) {
      if (String(ownId) !== String(req.user._id) && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Only the item owner can accept or reject the request.' });
      }
    }

    const updates = { status };
    if (exchangeMethod) updates.exchangeMethod = exchangeMethod;
    if (meetupLocation) updates.meetupLocation = meetupLocation;

    const updated = await store.updateSwapRequest(req.params.id, updates);

    // Notify in chat thread
    await store.createMessage({
      swapRequestId: swap._id,
      sender: req.user._id,
      content: `Swap status updated to "${status.toUpperCase().replace('_', ' ')}".`,
      messageType: 'system_alert',
      metadata: { newStatus: status }
    });

    res.status(200).json({ success: true, swap: updated });
  } catch (error) {
    console.error('Update swap error:', error);
    res.status(500).json({ success: false, message: 'Failed to update swap status.' });
  }
}

async function confirmAgreement(req, res) {
  try {
    const swap = await store.getSwapRequestById(req.params.id);
    if (!swap) {
      return res.status(404).json({ success: false, message: 'Swap request not found.' });
    }

    const reqId = swap.requester?._id || swap.requester;
    const ownId = swap.owner?._id || swap.owner;
    const isRequester = String(reqId) === String(req.user._id);
    const isOwner = String(ownId) === String(req.user._id);

    if (!isRequester && !isOwner) {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    const currentAgreement = swap.agreementConfirmed || {
      requesterConfirmed: false,
      ownerConfirmed: false,
      confirmedAt: null
    };

    if (isRequester) currentAgreement.requesterConfirmed = true;
    if (isOwner) currentAgreement.ownerConfirmed = true;

    let newStatus = swap.status;
    if (currentAgreement.requesterConfirmed && currentAgreement.ownerConfirmed) {
      currentAgreement.confirmedAt = new Date();
      newStatus = 'in_transit'; // Ready for courier or meet-up
    } else {
      newStatus = 'negotiating';
    }

    const updated = await store.updateSwapRequest(req.params.id, {
      agreementConfirmed: currentAgreement,
      status: newStatus
    });

    await store.createMessage({
      swapRequestId: swap._id,
      sender: req.user._id,
      content: `${req.user.name} has confirmed the swap agreement terms! ${
        currentAgreement.requesterConfirmed && currentAgreement.ownerConfirmed
          ? '🎉 Both users confirmed! Ready for exchange.'
          : 'Waiting for counterpart confirmation.'
      }`,
      messageType: 'agreement_proposal',
      metadata: { agreementConfirmed: currentAgreement }
    });

    res.status(200).json({ success: true, swap: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to confirm agreement.' });
  }
}

async function updateCourierTracking(req, res) {
  try {
    const { carrier, trackingCode } = req.body;
    const swap = await store.getSwapRequestById(req.params.id);

    if (!swap) {
      return res.status(404).json({ success: false, message: 'Swap not found.' });
    }

    const isRequester = String(swap.requester?._id || swap.requester) === String(req.user._id);
    const tracking = swap.courierTracking || { carrier: '', requesterTrackingCode: '', ownerTrackingCode: '' };

    if (carrier) tracking.carrier = carrier;
    if (isRequester) {
      tracking.requesterTrackingCode = trackingCode;
    } else {
      tracking.ownerTrackingCode = trackingCode;
    }

    const updated = await store.updateSwapRequest(req.params.id, {
      courierTracking: tracking,
      exchangeMethod: 'courier_shipping'
    });

    await store.createMessage({
      swapRequestId: swap._id,
      sender: req.user._id,
      content: `📦 Shipping tracking updated by ${req.user.name}: Carrier ${carrier || 'Courier'} - Tracking #${trackingCode}`,
      messageType: 'system_alert',
      metadata: { tracking }
    });

    res.status(200).json({ success: true, swap: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update courier tracking.' });
  }
}

module.exports = {
  createSwap,
  getUserSwaps,
  getSwapDetails,
  updateSwapStatus,
  confirmAgreement,
  updateCourierTracking
};
