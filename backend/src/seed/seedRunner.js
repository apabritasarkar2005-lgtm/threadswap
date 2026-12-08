const mongoose = require('mongoose');
const { MONGODB_URI } = require('../config/config');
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
} = require('./seedData');

async function seedDatabase() {
  try {
    console.log('Connecting to MongoDB at:', MONGODB_URI);
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000
    });
    console.log('MongoDB connected successfully. Clearing existing collections...');

    await User.deleteMany({});
    await Listing.deleteMany({});
    await SwapRequest.deleteMany({});
    await Message.deleteMany({});
    await Dispute.deleteMany({});

    console.log('Inserting seed collections...');
    await User.insertMany(initialUsers);
    await Listing.insertMany(initialListings);
    await SwapRequest.insertMany(initialSwapRequests);
    await Message.insertMany(initialMessages);
    await Dispute.insertMany(initialDisputes);

    console.log('✅ Seed completed successfully!');
    console.log(`- ${initialUsers.length} Users`);
    console.log(`- ${initialListings.length} Listings`);
    console.log(`- ${initialSwapRequests.length} Swap Requests`);
    console.log(`- ${initialMessages.length} Messages`);
    console.log(`- ${initialDisputes.length} Disputes`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Database seeding failed:', error.message);
    process.exit(1);
  }
}

seedDatabase();
