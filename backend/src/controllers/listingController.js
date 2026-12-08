const store = require('../services/store');
const { inferBrandTier, calculateEstimatedValue } = require('../services/valueCalculator');

async function getListings(req, res) {
  try {
    const {
      category,
      clothingType,
      condition,
      size,
      brandTier,
      search,
      status,
      lat,
      lng,
      maxDistanceKm,
      ownerId,
      sortBy
    } = req.query;

    const listings = await store.getAllListings({
      category,
      clothingType,
      condition,
      size,
      brandTier,
      search,
      status: status || 'available',
      lat,
      lng,
      maxDistanceKm,
      ownerId,
      sortBy
    });

    res.status(200).json({
      success: true,
      count: listings.length,
      listings
    });
  } catch (error) {
    console.error('Get listings error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve listings.' });
  }
}

async function getListingDetails(req, res) {
  try {
    const listing = await store.getListingById(req.params.id);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }
    res.status(200).json({ success: true, listing });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve listing details.' });
  }
}

async function createListing(req, res) {
  try {
    const {
      title,
      description,
      category,
      clothingType,
      size,
      brand,
      brandTier,
      condition,
      estimatedValue,
      images,
      location,
      tags
    } = req.body;

    if (!title || !description || !category || !clothingType || !size || !brand || !condition) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required garment fields (title, desc, category, type, size, brand, condition).'
      });
    }

    const determinedBrandTier = brandTier || inferBrandTier(brand);
    const finalEstimatedValue = estimatedValue
      ? Number(estimatedValue)
      : calculateEstimatedValue({ clothingType, brandTier: determinedBrandTier, condition });

    // Fallback image if user did not provide one
    const safeImages = Array.isArray(images) && images.length > 0
      ? images
      : ['https://images.unsplash.com/photo-1523381294911-8d3cead13475?auto=format&fit=crop&w=800&q=80'];

    const newListing = await store.createListing({
      title,
      description,
      category,
      clothingType,
      size,
      brand,
      brandTier: determinedBrandTier,
      condition,
      estimatedValue: finalEstimatedValue,
      images: safeImages,
      owner: req.user._id,
      location: location || req.user.location,
      tags: tags || []
    });

    res.status(201).json({
      success: true,
      listing: newListing
    });
  } catch (error) {
    console.error('Create listing error:', error);
    res.status(500).json({ success: false, message: 'Failed to create listing.' });
  }
}

async function updateListing(req, res) {
  try {
    const listing = await store.getListingById(req.params.id);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }

    const ownerId = listing.owner?._id || listing.owner;
    if (String(ownerId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this listing.' });
    }

    const updated = await store.updateListing(req.params.id, req.body);
    res.status(200).json({ success: true, listing: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update listing.' });
  }
}

async function deleteListing(req, res) {
  try {
    const listing = await store.getListingById(req.params.id);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }

    const ownerId = listing.owner?._id || listing.owner;
    if (String(ownerId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this listing.' });
    }

    await store.deleteListing(req.params.id);
    res.status(200).json({ success: true, message: 'Listing deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete listing.' });
  }
}

module.exports = {
  getListings,
  getListingDetails,
  createListing,
  updateListing,
  deleteListing
};
