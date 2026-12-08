const mongoose = require('mongoose');

const swapRequestSchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    targetListing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Listing',
      required: true
    },
    offeredListing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Listing',
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'negotiating', 'in_transit', 'completed', 'cancelled'],
      default: 'pending'
    },
    requesterNote: {
      type: String,
      default: ''
    },
    fairnessComparison: {
      targetValue: { type: Number, default: 0 },
      offeredValue: { type: Number, default: 0 },
      difference: { type: Number, default: 0 },
      fairnessVerdict: {
        type: String,
        enum: ['Fair Swap', 'Favors Target Owner', 'Favors Requester'],
        default: 'Fair Swap'
      }
    },
    exchangeMethod: {
      type: String,
      enum: ['local_meetup', 'courier_shipping'],
      default: 'local_meetup'
    },
    meetupLocation: {
      type: String,
      default: 'Public Safe Exchange Zone / Central Mall'
    },
    courierTracking: {
      carrier: { type: String, default: '' },
      requesterTrackingCode: { type: String, default: '' },
      ownerTrackingCode: { type: String, default: '' }
    },
    agreementConfirmed: {
      requesterConfirmed: { type: Boolean, default: false },
      ownerConfirmed: { type: Boolean, default: false },
      confirmedAt: { type: Date }
    },
    completionRating: {
      requesterRating: { type: Number, min: 1, max: 5 },
      ownerRating: { type: Number, min: 1, max: 5 }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('SwapRequest', swapRequestSchema);
