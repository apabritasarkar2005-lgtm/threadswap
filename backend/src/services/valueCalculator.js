/**
 * Sustainable Clothing Swap Value Calculation Engine
 * Estimates fair barter value based on Garment Category, Brand Tier, and Condition.
 */

const CATEGORY_BASE_VALUES = {
  Outerwear: 65,
  Dress: 45,
  Footwear: 50,
  Jeans: 38,
  Sweater: 35,
  Hoodie: 35,
  Pants: 32,
  'T-Shirt': 20,
  Bag: 35,
  Accessories: 25,
  Skirt: 30,
  Other: 25
};

const BRAND_TIER_FACTORS = {
  Luxury: 3.5,     // Gucci, Prada, Burberry, Louis Vuitton
  Premium: 2.0,    // Patagonia, Reformation, Ralph Lauren, COS
  'High Street': 1.2, // Zara, Nike, Levi's, Mango, Adidas
  'Fast Fashion': 0.8, // H&M, Shein, Forever 21
  Vintage: 1.8      // Curated 80s/90s vintage garments
};

const CONDITION_FACTORS = {
  'Brand New with Tags': 1.0,
  'Like New': 0.85,
  'Gently Used': 0.65,
  'Well Worn': 0.40
};

// Known brands mapping to automatically suggest tier
const KNOWN_BRANDS = {
  gucci: 'Luxury',
  prada: 'Luxury',
  burberry: 'Luxury',
  chanel: 'Luxury',
  'louis vuitton': 'Luxury',
  dior: 'Luxury',
  patagonia: 'Premium',
  reformation: 'Premium',
  'ralph lauren': 'Premium',
  cos: 'Premium',
  aritzia: 'Premium',
  sandro: 'Premium',
  zara: 'High Street',
  nike: 'High Street',
  adidas: 'High Street',
  "levi's": 'High Street',
  levis: 'High Street',
  mango: 'High Street',
  asos: 'High Street',
  uniqlo: 'High Street',
  gap: 'High Street',
  'h&m': 'Fast Fashion',
  hm: 'Fast Fashion',
  shein: 'Fast Fashion',
  'forever 21': 'Fast Fashion',
  primark: 'Fast Fashion'
};

function inferBrandTier(brandName) {
  if (!brandName) return 'High Street';
  const clean = brandName.toLowerCase().trim();
  return KNOWN_BRANDS[clean] || 'High Street';
}

function calculateEstimatedValue({ clothingType, brandTier, condition, originalRetailPrice }) {
  const base = CATEGORY_BASE_VALUES[clothingType] || CATEGORY_BASE_VALUES['Other'];
  const brandFactor = BRAND_TIER_FACTORS[brandTier] || 1.2;
  const conditionFactor = CONDITION_FACTORS[condition] || 0.65;

  let calculated = base * brandFactor * conditionFactor;

  // If user provided original retail price, blend it in (50% calculated, 50% depreciated original)
  if (originalRetailPrice && Number(originalRetailPrice) > 0) {
    const depreciated = Number(originalRetailPrice) * conditionFactor * (brandTier === 'Luxury' ? 0.75 : 0.45);
    calculated = (calculated + depreciated) / 2;
  }

  return Math.max(10, Math.round(calculated));
}

function compareSwapFairness(valueA, valueB) {
  const valA = Number(valueA) || 0;
  const valB = Number(valueB) || 0;
  const maxVal = Math.max(valA, valB);
  
  if (maxVal === 0) {
    return {
      fairnessVerdict: 'Fair Swap',
      difference: 0,
      percentageDifference: 0,
      score: 100,
      advice: 'Equal zero valuation.'
    };
  }

  const difference = Math.abs(valA - valB);
  const percentageDifference = Math.round((difference / maxVal) * 100);

  let fairnessVerdict = 'Fair Swap';
  let advice = 'These items have comparable barter value. A well-balanced swap!';
  let score = Math.max(0, 100 - percentageDifference);

  if (percentageDifference > 25) {
    if (valA > valB) {
      fairnessVerdict = 'Favors Target Owner';
      advice = `Item offered is valued lower by $${difference}. Consider adding a second accessory or sweetening the deal.`;
    } else {
      fairnessVerdict = 'Favors Requester';
      advice = `You are offering an item valued $${difference} higher. Excellent barter deal for the recipient!`;
    }
  }

  return {
    fairnessVerdict,
    difference,
    percentageDifference,
    score,
    advice
  };
}

// Haversine distance calculator for location matching (km)
function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

module.exports = {
  CATEGORY_BASE_VALUES,
  BRAND_TIER_FACTORS,
  CONDITION_FACTORS,
  KNOWN_BRANDS,
  inferBrandTier,
  calculateEstimatedValue,
  compareSwapFairness,
  calculateDistanceKm
};
