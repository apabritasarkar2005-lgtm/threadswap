const {
  calculateEstimatedValue,
  compareSwapFairness,
  inferBrandTier,
  CATEGORY_BASE_VALUES,
  BRAND_TIER_FACTORS,
  CONDITION_FACTORS
} = require('../services/valueCalculator');
const store = require('../services/store');

async function estimateValue(req, res) {
  try {
    const { clothingType, brand, brandTier, condition, originalRetailPrice } = req.body;

    const detectedTier = brandTier || inferBrandTier(brand);
    const estimatedValue = calculateEstimatedValue({
      clothingType: clothingType || 'T-Shirt',
      brandTier: detectedTier,
      condition: condition || 'Gently Used',
      originalRetailPrice
    });

    res.status(200).json({
      success: true,
      data: {
        clothingType: clothingType || 'T-Shirt',
        brand: brand || 'Generic',
        inferredBrandTier: detectedTier,
        condition: condition || 'Gently Used',
        estimatedValue,
        baseValue: CATEGORY_BASE_VALUES[clothingType] || CATEGORY_BASE_VALUES['Other'],
        tierMultiplier: BRAND_TIER_FACTORS[detectedTier],
        conditionMultiplier: CONDITION_FACTORS[condition] || 0.65
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to calculate estimate.' });
  }
}

async function compareItems(req, res) {
  try {
    const { itemAValue, itemBValue, itemAId, itemBId } = req.body;

    let valA = itemAValue;
    let valB = itemBValue;
    let itemA = null;
    let itemB = null;

    if (itemAId) {
      itemA = await store.getListingById(itemAId);
      if (itemA) valA = itemA.estimatedValue;
    }

    if (itemBId) {
      itemB = await store.getListingById(itemBId);
      if (itemB) valB = itemB.estimatedValue;
    }

    const comparison = compareSwapFairness(valA, valB);

    res.status(200).json({
      success: true,
      comparison: {
        ...comparison,
        itemA: itemA ? { id: itemA._id, title: itemA.title, value: valA } : { value: valA },
        itemB: itemB ? { id: itemB._id, title: itemB.title, value: valB } : { value: valB }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to compare items.' });
  }
}

async function getFairMatches(req, res) {
  try {
    const { value, tolerance = 25, excludeId } = req.query;
    const targetValue = Number(value) || 50;
    const tolerancePct = Number(tolerance) / 100;

    const minVal = targetValue * (1 - tolerancePct);
    const maxVal = targetValue * (1 + tolerancePct);

    const allListings = await store.getAllListings({ status: 'available' });

    const matches = allListings
      .filter(item => {
        if (excludeId && String(item._id) === String(excludeId)) return false;
        return item.estimatedValue >= minVal && item.estimatedValue <= maxVal;
      })
      .map(item => ({
        ...item,
        fairness: compareSwapFairness(targetValue, item.estimatedValue)
      }))
      .slice(0, 8);

    res.status(200).json({
      success: true,
      targetValue,
      range: { min: Math.round(minVal), max: Math.round(maxVal) },
      count: matches.length,
      matches
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch fair swap matches.' });
  }
}

module.exports = {
  estimateValue,
  compareItems,
  getFairMatches
};
