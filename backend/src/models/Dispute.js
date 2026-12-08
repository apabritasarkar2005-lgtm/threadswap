const mongoose = require('mongoose');

const disputeSchema = new mongoose.Schema(
  {
    swapRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SwapRequest',
      required: true
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    reportedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    reason: {
      type: String,
      required: true,
      enum: [
        'Item not as described',
        'Item not received / ghosted',
        'Inappropriate messaging',
        'Counterfeit / damage not disclosed',
        'Other'
      ]
    },
    details: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['open', 'under_review', 'resolved', 'dismissed'],
      default: 'open'
    },
    adminNotes: {
      type: String,
      default: ''
    },
    resolution: {
      type: String,
      default: ''
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Dispute', disputeSchema);
