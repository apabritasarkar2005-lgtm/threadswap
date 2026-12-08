const mongoose = require('mongoose');
const { MONGODB_URI } = require('./config');
const store = require('../services/store');

// Ensure all Mongoose schemas are registered before any query executes
const User = require('../models/User');
const Listing = require('../models/Listing');
const SwapRequest = require('../models/SwapRequest');
const Message = require('../models/Message');
const Dispute = require('../models/Dispute');

const {
  initialUsers,
  initialListings,
  initialSwapRequests,
  initialMessages,
  initialDisputes
} = require('../seed/seedData');

// Cache connection state across serverless invocations
let cached = global.__mongooseCache;
if (!cached) {
  cached = global.__mongooseCache = { conn: null, promise: null, seededChecked: false, lastFailedAt: 0 };
}

async function seedIfEmpty() {
  if (cached.seededChecked) return;
  cached.seededChecked = true;
  try {
    const [userCount, listingCount] = await Promise.all([
      User.countDocuments(),
      Listing.countDocuments()
    ]);

    if (userCount === 0 && listingCount === 0) {
      await User.insertMany(initialUsers);
      await Listing.insertMany(initialListings);
      await SwapRequest.insertMany(initialSwapRequests);
      await Message.insertMany(initialMessages);
      await Dispute.insertMany(initialDisputes);
      console.log('🌱 Empty MongoDB initialized with demo seed data.');
    }
  } catch (err) {
    console.warn('⚠️ Auto-seed check skipped:', err.message);
  }
}

async function connectDB() {
  // If already connected, keep store status synced
  if (mongoose.connection.readyState === 1) {
    store.setMongoConnected(true);
    return mongoose.connection;
  }

  // On Vercel without an external MONGODB_URI configured, skip waiting on localhost
  const isVercel = Boolean(process.env.VERCEL);
  const hasExplicitUri = Boolean(process.env.MONGODB_URI);
  if (isVercel && !hasExplicitUri) {
    store.setMongoConnected(false);
    return null;
  }

  // Cooldown after a connection failure so requests don't stall waiting on timeouts
  if (cached.lastFailedAt && Date.now() - cached.lastFailedAt < 60000) {
    store.setMongoConnected(false);
    return null;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI, {
        serverSelectionTimeoutMS: 3000,
        bufferCommands: false
      })
      .then(async mongooseInstance => {
        store.setMongoConnected(true);
        cached.conn = mongooseInstance;
        cached.lastFailedAt = 0;
        await seedIfEmpty();
        return mongooseInstance;
      })
      .catch(err => {
        cached.promise = null;
        cached.lastFailedAt = Date.now();
        store.setMongoConnected(false);
        console.log('ℹ️ MongoDB unavailable, running in resilient in-memory dual-mode:', err.message);
        return null;
      });
  }

  return cached.promise;
}

module.exports = { connectDB };
