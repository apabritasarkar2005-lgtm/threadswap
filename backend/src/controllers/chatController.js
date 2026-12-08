const store = require('../services/store');

async function getSwapMessages(req, res) {
  try {
    const swap = await store.getSwapRequestById(req.params.swapId);
    if (!swap) {
      return res.status(404).json({ success: false, message: 'Swap request not found.' });
    }

    const reqId = swap.requester?._id || swap.requester;
    const ownId = swap.owner?._id || swap.owner;
    const isParticipant = String(reqId) === String(req.user._id) || String(ownId) === String(req.user._id);

    if (!isParticipant && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized to view this conversation.' });
    }

    const messages = await store.getMessagesForSwap(req.params.swapId);
    res.status(200).json({ success: true, count: messages.length, messages });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve messages.' });
  }
}

async function sendMessage(req, res) {
  try {
    const { content, messageType, metadata } = req.body;
    const { swapId } = req.params;

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Message content cannot be empty.' });
    }

    const swap = await store.getSwapRequestById(swapId);
    if (!swap) {
      return res.status(404).json({ success: false, message: 'Swap request not found.' });
    }

    const reqId = swap.requester?._id || swap.requester;
    const ownId = swap.owner?._id || swap.owner;
    const isParticipant = String(reqId) === String(req.user._id) || String(ownId) === String(req.user._id);

    if (!isParticipant && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized to post to this conversation.' });
    }

    const newMsg = await store.createMessage({
      swapRequestId: swapId,
      sender: req.user._id,
      content: content.trim(),
      messageType: messageType || 'text',
      metadata: metadata || {}
    });

    // If socket io instance is attached to app, broadcast to room
    const io = req.app.get('io');
    if (io) {
      io.to(`swap_${swapId}`).emit('new_message', newMsg);
    }

    res.status(201).json({ success: true, message: newMsg });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ success: false, message: 'Failed to send message.' });
  }
}

module.exports = {
  getSwapMessages,
  sendMessage
};
