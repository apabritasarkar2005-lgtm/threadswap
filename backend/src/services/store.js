const mongoose = require('mongoose');
require('../models/User');
require('../models/Listing');
require('../models/SwapRequest');
require('../models/Message');
require('../models/Dispute');
const {
  initialUsers,
  initialListings,
  initialSwapRequests,
  initialMessages,
  initialDisputes
} = require('../seed/seedData');
const { calculateDistanceKm } = require('./valueCalculator');

// Memory store collections initialized with deep copies of seed data
let usersDb = JSON.parse(JSON.stringify(initialUsers));
let listingsDb = JSON.parse(JSON.stringify(initialListings));
let swapRequestsDb = JSON.parse(JSON.stringify(initialSwapRequests));
let messagesDb = JSON.parse(JSON.stringify(initialMessages));
let disputesDb = JSON.parse(JSON.stringify(initialDisputes));

let mongoConnected = false;

function setMongoConnected(status) {
  mongoConnected = status;
}

function isConnected() {
  return mongoConnected && mongoose.connection.readyState === 1;
}

function generateId() {
  return new mongoose.Types.ObjectId().toString();
}

// Helper to populate user preview
function populateUser(userId) {
  const user = usersDb.find(u => String(u._id) === String(userId));
  if (!user) return null;
  const { password, ...safeUser } = user;
  return safeUser;
}

// Helper to populate listing preview
function populateListing(listingId) {
  const listing = listingsDb.find(l => String(l._id) === String(listingId));
  if (!listing) return null;
  const copy = { ...listing };
  if (copy.owner && typeof copy.owner === 'string') {
    copy.owner = populateUser(copy.owner);
  }
  return copy;
}

// ----------------- USER METHODS -----------------
async function findUserByEmail(email) {
  if (isConnected()) {
    const User = mongoose.model('User');
    return await User.findOne({ email: email.toLowerCase().trim() });
  }
  return usersDb.find(u => u.email.toLowerCase() === email.toLowerCase().trim()) || null;
}

async function findUserById(id) {
  if (isConnected()) {
    const User = mongoose.model('User');
    return await User.findById(id).select('-password');
  }
  const u = usersDb.find(x => String(x._id) === String(id));
  if (!u) return null;
  const { password, ...safeUser } = u;
  return safeUser;
}

async function createUser(data) {
  if (isConnected()) {
    const User = mongoose.model('User');
    const user = new User(data);
    await user.save();
    return user;
  }
  const newUser = {
    _id: generateId(),
    ...data,
    ecoImpact: data.ecoImpact || { itemsSwapped: 0, textileSavedKg: 0, co2SavedKg: 0 },
    isSuspended: false,
    createdAt: new Date()
  };
  usersDb.push(newUser);
  return newUser;
}

async function updateUser(id, updateData) {
  if (isConnected()) {
    const User = mongoose.model('User');
    return await User.findByIdAndUpdate(id, updateData, { new: true }).select('-password');
  }
  const idx = usersDb.findIndex(u => String(u._id) === String(id));
  if (idx === -1) return null;
  usersDb[idx] = { ...usersDb[idx], ...updateData, updatedAt: new Date() };
  const { password, ...safe } = usersDb[idx];
  return safe;
}

async function getAllUsers() {
  if (isConnected()) {
    const User = mongoose.model('User');
    return await User.find().select('-password').sort({ createdAt: -1 });
  }
  return usersDb.map(({ password, ...u }) => u);
}

// ----------------- LISTING METHODS -----------------
async function getAllListings(filters = {}) {
  const {
    category,
    clothingType,
    condition,
    size,
    brandTier,
    search,
    status = 'available',
    lat,
    lng,
    maxDistanceKm,
    ownerId,
    sortBy = 'newest'
  } = filters;

  if (isConnected()) {
    const Listing = mongoose.model('Listing');
    let query = {};

    if (category && category !== 'All') query.category = category;
    if (clothingType && clothingType !== 'All') query.clothingType = clothingType;
    if (condition && condition !== 'All') query.condition = condition;
    if (size && size !== 'All') query.size = size;
    if (brandTier && brandTier !== 'All') query.brandTier = brandTier;
    if (status && status !== 'All') query.status = status;
    if (ownerId) query.owner = ownerId;

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { 'location.city': { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    let sort = { createdAt: -1 };
    if (sortBy === 'value_low') sort = { estimatedValue: 1 };
    if (sortBy === 'value_high') sort = { estimatedValue: -1 };

    let results = await Listing.find(query).populate('owner', '-password').sort(sort).lean();

    // Apply distance filter in memory if lat/lng specified
    if (lat && lng) {
      const userLat = parseFloat(lat);
      const userLng = parseFloat(lng);
      results = results.map(item => {
        if (item.location && item.location.coordinates) {
          item.distanceKm = calculateDistanceKm(
            userLat,
            userLng,
            item.location.coordinates.lat,
            item.location.coordinates.lng
          );
        }
        return item;
      });

      if (maxDistanceKm) {
        results = results.filter(
          item => item.distanceKm !== null && item.distanceKm <= parseFloat(maxDistanceKm)
        );
      }

      if (sortBy === 'distance') {
        results.sort((a, b) => (a.distanceKm || 99999) - (b.distanceKm || 99999));
      }
    }

    return results;
  }

  // Memory fallback logic
  let results = listingsDb.filter(l => {
    if (status && status !== 'All' && l.status !== status) return false;
    if (category && category !== 'All' && l.category !== category) return false;
    if (clothingType && clothingType !== 'All' && l.clothingType !== clothingType) return false;
    if (condition && condition !== 'All' && l.condition !== condition) return false;
    if (size && size !== 'All' && l.size !== size) return false;
    if (brandTier && brandTier !== 'All' && l.brandTier !== brandTier) return false;
    if (ownerId && String(l.owner) !== String(ownerId) && String(l.owner?._id) !== String(ownerId)) return false;

    if (search) {
      const q = search.toLowerCase();
      const inTitle = (l.title || '').toLowerCase().includes(q);
      const inDesc = (l.description || '').toLowerCase().includes(q);
      const inBrand = (l.brand || '').toLowerCase().includes(q);
      const inCity = (l.location?.city || '').toLowerCase().includes(q);
      const inTags = Array.isArray(l.tags) && l.tags.some(t => t.toLowerCase().includes(q));
      if (!inTitle && !inDesc && !inBrand && !inCity && !inTags) return false;
    }

    return true;
  });

  // Populate owner & distance
  results = results.map(item => {
    const populated = { ...item };
    const ownerIdVal = typeof item.owner === 'object' ? item.owner?._id : item.owner;
    populated.owner = populateUser(ownerIdVal);

    if (lat && lng && item.location?.coordinates) {
      populated.distanceKm = calculateDistanceKm(
        parseFloat(lat),
        parseFloat(lng),
        item.location.coordinates.lat,
        item.location.coordinates.lng
      );
    }
    return populated;
  });

  if (maxDistanceKm && lat && lng) {
    results = results.filter(
      item => item.distanceKm !== null && item.distanceKm <= parseFloat(maxDistanceKm)
    );
  }

  // Sorting
  if (sortBy === 'value_low') {
    results.sort((a, b) => a.estimatedValue - b.estimatedValue);
  } else if (sortBy === 'value_high') {
    results.sort((a, b) => b.estimatedValue - a.estimatedValue);
  } else if (sortBy === 'distance') {
    results.sort((a, b) => (a.distanceKm || 99999) - (b.distanceKm || 99999));
  } else {
    results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  return results;
}

async function getListingById(id) {
  if (isConnected()) {
    const Listing = mongoose.model('Listing');
    return await Listing.findById(id).populate('owner', '-password');
  }
  const item = listingsDb.find(l => String(l._id) === String(id));
  if (!item) return null;
  const populated = { ...item };
  const ownerIdVal = typeof item.owner === 'object' ? item.owner?._id : item.owner;
  populated.owner = populateUser(ownerIdVal);
  return populated;
}

async function createListing(data) {
  if (isConnected()) {
    const Listing = mongoose.model('Listing');
    const listing = new Listing(data);
    await listing.save();
    return await Listing.findById(listing._id).populate('owner', '-password');
  }
  const newListing = {
    _id: generateId(),
    ...data,
    status: data.status || 'available',
    isFeatured: data.isFeatured || false,
    isFlagged: false,
    createdAt: new Date()
  };
  listingsDb.unshift(newListing);
  const populated = { ...newListing };
  populated.owner = populateUser(newListing.owner);
  return populated;
}

async function updateListing(id, updateData) {
  if (isConnected()) {
    const Listing = mongoose.model('Listing');
    return await Listing.findByIdAndUpdate(id, updateData, { new: true }).populate('owner', '-password');
  }
  const idx = listingsDb.findIndex(l => String(l._id) === String(id));
  if (idx === -1) return null;
  listingsDb[idx] = { ...listingsDb[idx], ...updateData, updatedAt: new Date() };
  return getListingById(id);
}

async function deleteListing(id) {
  if (isConnected()) {
    const Listing = mongoose.model('Listing');
    return await Listing.findByIdAndDelete(id);
  }
  const idx = listingsDb.findIndex(l => String(l._id) === String(id));
  if (idx === -1) return null;
  const removed = listingsDb.splice(idx, 1)[0];
  return removed;
}

// ----------------- SWAP REQUEST METHODS -----------------
async function getSwapRequestsForUser(userId) {
  if (isConnected()) {
    const SwapRequest = mongoose.model('SwapRequest');
    return await SwapRequest.find({
      $or: [{ requester: userId }, { owner: userId }]
    })
      .populate('requester', '-password')
      .populate('owner', '-password')
      .populate('targetListing')
      .populate('offeredListing')
      .sort({ updatedAt: -1, createdAt: -1 });
  }

  return swapRequestsDb
    .filter(
      sr =>
        String(sr.requester?._id || sr.requester) === String(userId) ||
        String(sr.owner?._id || sr.owner) === String(userId)
    )
    .map(sr => ({
      ...sr,
      requester: populateUser(sr.requester?._id || sr.requester),
      owner: populateUser(sr.owner?._id || sr.owner),
      targetListing: populateListing(sr.targetListing?._id || sr.targetListing),
      offeredListing: populateListing(sr.offeredListing?._id || sr.offeredListing)
    }))
    .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
}

async function getSwapRequestById(id) {
  if (isConnected()) {
    const SwapRequest = mongoose.model('SwapRequest');
    return await SwapRequest.findById(id)
      .populate('requester', '-password')
      .populate('owner', '-password')
      .populate('targetListing')
      .populate('offeredListing');
  }

  const sr = swapRequestsDb.find(x => String(x._id) === String(id));
  if (!sr) return null;
  return {
    ...sr,
    requester: populateUser(sr.requester?._id || sr.requester),
    owner: populateUser(sr.owner?._id || sr.owner),
    targetListing: populateListing(sr.targetListing?._id || sr.targetListing),
    offeredListing: populateListing(sr.offeredListing?._id || sr.offeredListing)
  };
}

async function createSwapRequest(data) {
  if (isConnected()) {
    const SwapRequest = mongoose.model('SwapRequest');
    const sr = new SwapRequest(data);
    await sr.save();
    await updateListing(data.targetListing, { status: 'swap_pending' });
    await updateListing(data.offeredListing, { status: 'swap_pending' });
    return await getSwapRequestById(sr._id);
  }

  const newSr = {
    _id: generateId(),
    ...data,
    status: data.status || 'pending',
    agreementConfirmed: data.agreementConfirmed || {
      requesterConfirmed: false,
      ownerConfirmed: false,
      confirmedAt: null
    },
    courierTracking: data.courierTracking || { carrier: '', requesterTrackingCode: '', ownerTrackingCode: '' },
    createdAt: new Date(),
    updatedAt: new Date()
  };
  swapRequestsDb.unshift(newSr);

  // If status is pending, mark target and offered listing as swap_pending
  await updateListing(data.targetListing, { status: 'swap_pending' });
  await updateListing(data.offeredListing, { status: 'swap_pending' });

  return await getSwapRequestById(newSr._id);
}

async function updateSwapRequest(id, updateData) {
  if (isConnected()) {
    const SwapRequest = mongoose.model('SwapRequest');
    const updated = await SwapRequest.findByIdAndUpdate(
      id,
      { ...updateData, updatedAt: new Date() },
      { new: true }
    )
      .populate('requester', '-password')
      .populate('owner', '-password')
      .populate('targetListing')
      .populate('offeredListing');

    // If status became completed, increment eco impact for both users and mark listings swapped
    if (updateData.status === 'completed') {
      const User = mongoose.model('User');
      const Listing = mongoose.model('Listing');
      await User.findByIdAndUpdate(updated.requester._id, {
        $inc: { 'ecoImpact.itemsSwapped': 1, 'ecoImpact.textileSavedKg': 1.2, 'ecoImpact.co2SavedKg': 15 }
      });
      await User.findByIdAndUpdate(updated.owner._id, {
        $inc: { 'ecoImpact.itemsSwapped': 1, 'ecoImpact.textileSavedKg': 1.2, 'ecoImpact.co2SavedKg': 15 }
      });
      await Listing.findByIdAndUpdate(updated.targetListing._id, { status: 'swapped' });
      await Listing.findByIdAndUpdate(updated.offeredListing._id, { status: 'swapped' });
    } else if (updateData.status === 'rejected' || updateData.status === 'cancelled') {
      await updateListing(updated.targetListing._id, { status: 'available' });
      await updateListing(updated.offeredListing._id, { status: 'available' });
    }

    return updated;
  }

  const idx = swapRequestsDb.findIndex(s => String(s._id) === String(id));
  if (idx === -1) return null;
  swapRequestsDb[idx] = { ...swapRequestsDb[idx], ...updateData, updatedAt: new Date() };

  // Handle completion eco impact in memory
  if (updateData.status === 'completed') {
    const sr = swapRequestsDb[idx];
    const reqId = sr.requester?._id || sr.requester;
    const ownId = sr.owner?._id || sr.owner;

    const reqUser = usersDb.find(u => String(u._id) === String(reqId));
    if (reqUser) {
      reqUser.ecoImpact.itemsSwapped = (reqUser.ecoImpact.itemsSwapped || 0) + 1;
      reqUser.ecoImpact.textileSavedKg = Math.round(((reqUser.ecoImpact.textileSavedKg || 0) + 1.2) * 10) / 10;
      reqUser.ecoImpact.co2SavedKg = (reqUser.ecoImpact.co2SavedKg || 0) + 15;
    }

    const ownUser = usersDb.find(u => String(u._id) === String(ownId));
    if (ownUser) {
      ownUser.ecoImpact.itemsSwapped = (ownUser.ecoImpact.itemsSwapped || 0) + 1;
      ownUser.ecoImpact.textileSavedKg = Math.round(((ownUser.ecoImpact.textileSavedKg || 0) + 1.2) * 10) / 10;
      ownUser.ecoImpact.co2SavedKg = (ownUser.ecoImpact.co2SavedKg || 0) + 15;
    }

    const tId = sr.targetListing?._id || sr.targetListing;
    const oId = sr.offeredListing?._id || sr.offeredListing;
    await updateListing(tId, { status: 'swapped' });
    await updateListing(oId, { status: 'swapped' });
  } else if (updateData.status === 'rejected' || updateData.status === 'cancelled') {
    // Revert listings to available
    const sr = swapRequestsDb[idx];
    const tId = sr.targetListing?._id || sr.targetListing;
    const oId = sr.offeredListing?._id || sr.offeredListing;
    await updateListing(tId, { status: 'available' });
    await updateListing(oId, { status: 'available' });
  }

  return await getSwapRequestById(id);
}

// ----------------- CHAT / MESSAGES METHODS -----------------
async function getMessagesForSwap(swapRequestId) {
  if (isConnected()) {
    const Message = mongoose.model('Message');
    return await Message.find({ swapRequestId })
      .populate('sender', '-password')
      .sort({ createdAt: 1 });
  }

  return messagesDb
    .filter(m => String(m.swapRequestId) === String(swapRequestId))
    .map(m => ({
      ...m,
      sender: populateUser(m.sender?._id || m.sender)
    }))
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
}

async function createMessage(data) {
  if (isConnected()) {
    const Message = mongoose.model('Message');
    const msg = new Message(data);
    await msg.save();
    return await Message.findById(msg._id).populate('sender', '-password');
  }

  const newMsg = {
    _id: generateId(),
    ...data,
    read: false,
    createdAt: new Date()
  };
  messagesDb.push(newMsg);
  return {
    ...newMsg,
    sender: populateUser(newMsg.sender)
  };
}

// ----------------- DISPUTE METHODS -----------------
async function getAllDisputes() {
  if (isConnected()) {
    const Dispute = mongoose.model('Dispute');
    return await Dispute.find()
      .populate('reportedBy', '-password')
      .populate('reportedUser', '-password')
      .populate('swapRequestId')
      .sort({ createdAt: -1 });
  }

  return disputesDb.map(d => ({
    ...d,
    reportedBy: populateUser(d.reportedBy?._id || d.reportedBy),
    reportedUser: populateUser(d.reportedUser?._id || d.reportedUser),
    swapRequestId: swapRequestsDb.find(s => String(s._id) === String(d.swapRequestId?._id || d.swapRequestId))
  }));
}

async function createDispute(data) {
  if (isConnected()) {
    const Dispute = mongoose.model('Dispute');
    const dispute = new Dispute(data);
    await dispute.save();
    return dispute;
  }

  const newDispute = {
    _id: generateId(),
    ...data,
    status: 'open',
    adminNotes: '',
    resolution: '',
    createdAt: new Date()
  };
  disputesDb.unshift(newDispute);
  return newDispute;
}

async function updateDispute(id, updateData) {
  if (isConnected()) {
    const Dispute = mongoose.model('Dispute');
    return await Dispute.findByIdAndUpdate(id, updateData, { new: true });
  }

  const idx = disputesDb.findIndex(d => String(d._id) === String(id));
  if (idx === -1) return null;
  disputesDb[idx] = { ...disputesDb[idx], ...updateData, updatedAt: new Date() };
  return disputesDb[idx];
}

// ----------------- ANALYTICS & KPIS -----------------
async function getPlatformAnalytics() {
  const allUsersList = await getAllUsers();
  const allListingsList = await getAllListings({ status: 'All' });
  
  let allSwapsList;
  if (isConnected()) {
    const SwapRequest = mongoose.model('SwapRequest');
    allSwapsList = await SwapRequest.find();
  } else {
    allSwapsList = swapRequestsDb;
  }

  const totalUsers = allUsersList.length;
  const totalListings = allListingsList.length;
  const activeListings = allListingsList.filter(l => l.status === 'available').length;
  const successfulSwaps = allSwapsList.filter(s => s.status === 'completed').length;
  const activeSwaps = allSwapsList.filter(s => ['pending', 'accepted', 'negotiating', 'in_transit'].includes(s.status)).length;
  
  // Aggregate eco impact
  const totalTextileSavedKg = Math.round(
    allUsersList.reduce((acc, u) => acc + (u.ecoImpact?.textileSavedKg || 0), 0) * 10
  ) / 10;
  const totalCo2SavedKg = allUsersList.reduce((acc, u) => acc + (u.ecoImpact?.co2SavedKg || 0), 0);

  // Category breakdown
  const categoryCounts = {};
  allListingsList.forEach(l => {
    categoryCounts[l.category] = (categoryCounts[l.category] || 0) + 1;
  });

  return {
    kpis: {
      totalUsers,
      totalListings,
      activeListings,
      successfulSwaps,
      activeSwaps,
      swapSuccessRate: allSwapsList.length > 0 ? Math.round((successfulSwaps / allSwapsList.length) * 100) : 0,
      textileWasteSavedKg: totalTextileSavedKg,
      co2SavedKg: totalCo2SavedKg
    },
    categoryDistribution: categoryCounts,
    recentActivity: allSwapsList.slice(0, 5)
  };
}

module.exports = {
  setMongoConnected,
  isConnected,
  findUserByEmail,
  findUserById,
  createUser,
  updateUser,
  getAllUsers,
  getAllListings,
  getListingById,
  createListing,
  updateListing,
  deleteListing,
  getSwapRequestsForUser,
  getSwapRequestById,
  createSwapRequest,
  updateSwapRequest,
  getMessagesForSwap,
  createMessage,
  getAllDisputes,
  createDispute,
  updateDispute,
  getPlatformAnalytics
};
