const bcrypt = require('bcryptjs');

const defaultPasswordHash = bcrypt.hashSync('user123', 10);
const adminPasswordHash = bcrypt.hashSync('admin123', 10);

const initialUsers = [
  {
    _id: '663f1001a1b2c3d4e5f60001',
    name: 'Admin Moderator',
    email: 'admin@threadswap.com',
    password: adminPasswordHash,
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    bio: 'Platform moderator ensuring safe, fair, and sustainable swaps for everyone.',
    phone: '+1 212-555-0199',
    location: {
      city: 'New York',
      state: 'NY',
      postalCode: '10001',
      country: 'USA',
      coordinates: { lat: 40.7128, lng: -74.006 }
    },
    ecoImpact: {
      itemsSwapped: 18,
      textileSavedKg: 21.6,
      co2SavedKg: 270
    },
    isSuspended: false,
    createdAt: new Date('2024-01-10T10:00:00Z')
  },
  {
    _id: '663f1001a1b2c3d4e5f60002',
    name: 'Sophia Martinez',
    email: 'sophia@eco.com',
    password: defaultPasswordHash,
    role: 'user',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
    bio: 'Vintage hunter and circular fashion enthusiast. Down to swap jackets and dresses!',
    phone: '+1 718-555-0142',
    location: {
      city: 'Brooklyn',
      state: 'NY',
      postalCode: '11201',
      country: 'USA',
      coordinates: { lat: 40.6782, lng: -73.9442 }
    },
    ecoImpact: {
      itemsSwapped: 8,
      textileSavedKg: 9.6,
      co2SavedKg: 120
    },
    isSuspended: false,
    createdAt: new Date('2024-02-15T12:00:00Z')
  },
  {
    _id: '663f1001a1b2c3d4e5f60003',
    name: 'Liam Chen',
    email: 'liam@eco.com',
    password: defaultPasswordHash,
    role: 'user',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    bio: 'Minimalist wardrobe advocate. Swapping outdoor gear, sweaters, and denim.',
    phone: '+1 212-555-0188',
    location: {
      city: 'Manhattan',
      state: 'NY',
      postalCode: '10012',
      country: 'USA',
      coordinates: { lat: 40.7259, lng: -73.9984 }
    },
    ecoImpact: {
      itemsSwapped: 5,
      textileSavedKg: 6.0,
      co2SavedKg: 75
    },
    isSuspended: false,
    createdAt: new Date('2024-02-20T14:30:00Z')
  },
  {
    _id: '663f1001a1b2c3d4e5f60004',
    name: 'Emma Watson-Taylor',
    email: 'emma@eco.com',
    password: defaultPasswordHash,
    role: 'user',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
    bio: 'Stylist & slow fashion lover. Looking for statement coats, scarves, and accessories.',
    phone: '+1 917-555-0123',
    location: {
      city: 'Queens',
      state: 'NY',
      postalCode: '11101',
      country: 'USA',
      coordinates: { lat: 40.7498, lng: -73.9389 }
    },
    ecoImpact: {
      itemsSwapped: 11,
      textileSavedKg: 13.2,
      co2SavedKg: 165
    },
    isSuspended: false,
    createdAt: new Date('2024-03-01T09:15:00Z')
  },
  {
    _id: '663f1001a1b2c3d4e5f60005',
    name: 'Noah Patel',
    email: 'noah@eco.com',
    password: defaultPasswordHash,
    role: 'user',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    bio: 'Streetwear fan trying to shop zero new fast-fashion items this year.',
    phone: '+1 201-555-0167',
    location: {
      city: 'Jersey City',
      state: 'NJ',
      postalCode: '07302',
      country: 'USA',
      coordinates: { lat: 40.7178, lng: -74.0431 }
    },
    ecoImpact: {
      itemsSwapped: 4,
      textileSavedKg: 4.8,
      co2SavedKg: 60
    },
    isSuspended: false,
    createdAt: new Date('2024-03-12T16:45:00Z')
  }
];

const initialListings = [
  {
    _id: '663f2001a1b2c3d4e5f60101',
    title: "Vintage 90's Levi's Sherpa Trucker Denim Jacket",
    description: 'Authentic 90s vintage Levi Strauss trucker jacket with warm cream sherpa lining. Light indigo wash, heavy denim in superb condition with all original bronze hardware.',
    category: 'Outerwear',
    clothingType: 'Jacket',
    size: 'M',
    brand: "Levi's",
    brandTier: 'Vintage',
    condition: 'Like New',
    estimatedValue: 85,
    images: [
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80'
    ],
    owner: '663f1001a1b2c3d4e5f60002', // Sophia
    location: {
      city: 'Brooklyn',
      state: 'NY',
      postalCode: '11201',
      country: 'USA',
      coordinates: { lat: 40.6782, lng: -73.9442 }
    },
    status: 'available',
    isFeatured: true,
    isFlagged: false,
    tags: ['vintage', 'denim', 'levis', 'sherpa', 'winter'],
    createdAt: new Date('2024-04-01T10:00:00Z')
  },
  {
    _id: '663f2001a1b2c3d4e5f60102',
    title: 'Reformation Twilight Floral Crepe Midi Dress',
    description: 'Charming floral print Reformation midi dress with sweetheart neckline and subtle side slit. Worn once for a garden party. Dry cleaned and ready to swap for another statement dress.',
    category: 'Women',
    clothingType: 'Dress',
    size: 'S',
    brand: 'Reformation',
    brandTier: 'Premium',
    condition: 'Brand New with Tags',
    estimatedValue: 90,
    images: [
      'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&q=80'
    ],
    owner: '663f1001a1b2c3d4e5f60002', // Sophia
    location: {
      city: 'Brooklyn',
      state: 'NY',
      postalCode: '11201',
      country: 'USA',
      coordinates: { lat: 40.6782, lng: -73.9442 }
    },
    status: 'available',
    isFeatured: true,
    isFlagged: false,
    tags: ['floral', 'midi', 'sustainable', 'reformation'],
    createdAt: new Date('2024-04-03T11:20:00Z')
  },
  {
    _id: '663f2001a1b2c3d4e5f60103',
    title: 'Patagonia Better Sweater 1/4 Zip Fleece Pullover',
    description: 'Classic Patagonia quarter-zip fleece in Stonewash Heather grey. 100% recycled polyester fleece dyed with a low-impact process. Super cozy, minimal wear.',
    category: 'Men',
    clothingType: 'Sweater',
    size: 'L',
    brand: 'Patagonia',
    brandTier: 'Premium',
    condition: 'Like New',
    estimatedValue: 65,
    images: [
      'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=800&q=80'
    ],
    owner: '663f1001a1b2c3d4e5f60003', // Liam
    location: {
      city: 'Manhattan',
      state: 'NY',
      postalCode: '10012',
      country: 'USA',
      coordinates: { lat: 40.7259, lng: -73.9984 }
    },
    status: 'available',
    isFeatured: true,
    isFlagged: false,
    tags: ['patagonia', 'outdoor', 'fleece', 'sustainable'],
    createdAt: new Date('2024-04-05T09:10:00Z')
  },
  {
    _id: '663f2001a1b2c3d4e5f60104',
    title: 'Nike Air Max 90 "Infrared" Retro Sneakers',
    description: 'Iconic Air Max 90 silhouette in white/grey/black/radiant infrared. Worn a few times outdoors, midsoles crisp and clean, air bubble intact. Clean insoles.',
    category: 'Footwear',
    clothingType: 'Shoes',
    size: 'Shoe 10',
    brand: 'Nike',
    brandTier: 'High Street',
    condition: 'Gently Used',
    estimatedValue: 55,
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=800&q=80'
    ],
    owner: '663f1001a1b2c3d4e5f60003', // Liam
    location: {
      city: 'Manhattan',
      state: 'NY',
      postalCode: '10012',
      country: 'USA',
      coordinates: { lat: 40.7259, lng: -73.9984 }
    },
    status: 'available',
    isFeatured: false,
    isFlagged: false,
    tags: ['sneakers', 'nike', 'airmax', 'streetwear'],
    createdAt: new Date('2024-04-06T15:45:00Z')
  },
  {
    _id: '663f2001a1b2c3d4e5f60105',
    title: 'Burberry Vintage Check Cashmere Scarf',
    description: 'Iconic British heritage Nova Check scarf in 100% woven cashmere with fringe ends. Pristine vintage collector piece, incredibly soft and warm.',
    category: 'Accessories',
    clothingType: 'Other',
    size: 'One Size',
    brand: 'Burberry',
    brandTier: 'Luxury',
    condition: 'Like New',
    estimatedValue: 120,
    images: [
      'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?auto=format&fit=crop&w=800&q=80'
    ],
    owner: '663f1001a1b2c3d4e5f60004', // Emma
    location: {
      city: 'Queens',
      state: 'NY',
      postalCode: '11101',
      country: 'USA',
      coordinates: { lat: 40.7498, lng: -73.9389 }
    },
    status: 'available',
    isFeatured: true,
    isFlagged: false,
    tags: ['burberry', 'cashmere', 'luxury', 'scarf'],
    createdAt: new Date('2024-04-07T12:00:00Z')
  },
  {
    _id: '663f2001a1b2c3d4e5f60106',
    title: 'COS Minimalist Belted Wool Blend Trench Coat',
    description: 'Sculptural clean-cut outerwear by COS in navy blue. Notch lapels, deep welt pockets, removable tie belt. Perfect modern layering piece for spring/fall.',
    category: 'Outerwear',
    clothingType: 'Jacket',
    size: 'M',
    brand: 'COS',
    brandTier: 'Premium',
    condition: 'Like New',
    estimatedValue: 95,
    images: [
      'https://images.unsplash.com/photo-1539533018447-63fcce667823?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=800&q=80'
    ],
    owner: '663f1001a1b2c3d4e5f60004', // Emma
    location: {
      city: 'Queens',
      state: 'NY',
      postalCode: '11101',
      country: 'USA',
      coordinates: { lat: 40.7498, lng: -73.9389 }
    },
    status: 'swap_pending',
    isFeatured: true,
    isFlagged: false,
    tags: ['cos', 'minimalist', 'trench', 'wool'],
    createdAt: new Date('2024-04-08T14:15:00Z')
  },
  {
    _id: '663f2001a1b2c3d4e5f60107',
    title: 'Carhartt WIP Michigan Duck Canvas Chore Coat',
    description: 'Heavyweight organic cotton Dearborn canvas jacket in Hamilton Brown. Corduroy collar, blanket lining, triple stitched seams. Built to last decades.',
    category: 'Men',
    clothingType: 'Jacket',
    size: 'L',
    brand: 'Carhartt',
    brandTier: 'Premium',
    condition: 'Gently Used',
    estimatedValue: 80,
    images: [
      'https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=800&q=80'
    ],
    owner: '663f1001a1b2c3d4e5f60005', // Noah
    location: {
      city: 'Jersey City',
      state: 'NJ',
      postalCode: '07302',
      country: 'USA',
      coordinates: { lat: 40.7178, lng: -74.0431 }
    },
    status: 'available',
    isFeatured: false,
    isFlagged: false,
    tags: ['carhartt', 'workwear', 'canvas', 'jacket'],
    createdAt: new Date('2024-04-09T18:00:00Z')
  },
  {
    _id: '663f2001a1b2c3d4e5f60108',
    title: "Levi's 501 Original Fit Selvedge Denim Jeans",
    description: 'Straight leg button-fly 501s in raw indigo selvedge denim. Size 32W x 32L. Only washed cold once, zero fading, ready for personalized honeycombs.',
    category: 'Men',
    clothingType: 'Jeans',
    size: 'L',
    brand: "Levi's",
    brandTier: 'High Street',
    condition: 'Brand New with Tags',
    estimatedValue: 45,
    images: [
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1542272604-780c96856592?auto=format&fit=crop&w=800&q=80'
    ],
    owner: '663f1001a1b2c3d4e5f60005', // Noah
    location: {
      city: 'Jersey City',
      state: 'NJ',
      postalCode: '07302',
      country: 'USA',
      coordinates: { lat: 40.7178, lng: -74.0431 }
    },
    status: 'available',
    isFeatured: false,
    isFlagged: false,
    tags: ['levis', '501', 'selvedge', 'denim'],
    createdAt: new Date('2024-04-10T10:30:00Z')
  },
  {
    _id: '663f2001a1b2c3d4e5f60109',
    title: 'Zara Structured Double-Breasted Houndstooth Blazer',
    description: 'Chic tailored autumn blazer with peaked lapels and embossed gold buttons. Looks amazing dressed down with jeans or styled formally.',
    category: 'Women',
    clothingType: 'Jacket',
    size: 'M',
    brand: 'Zara',
    brandTier: 'High Street',
    condition: 'Gently Used',
    estimatedValue: 35,
    images: [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?auto=format&fit=crop&w=800&q=80'
    ],
    owner: '663f1001a1b2c3d4e5f60002', // Sophia
    location: {
      city: 'Brooklyn',
      state: 'NY',
      postalCode: '11201',
      country: 'USA',
      coordinates: { lat: 40.6782, lng: -73.9442 }
    },
    status: 'available',
    isFeatured: false,
    isFlagged: false,
    tags: ['zara', 'blazer', 'houndstooth', 'smart'],
    createdAt: new Date('2024-04-11T13:40:00Z')
  },
  {
    _id: '663f2001a1b2c3d4e5f60110',
    title: 'H&M Premium Selection Cashmere Crewneck Sweater',
    description: 'Soft oat beige 100% cashmere knit. Regular fit with ribbed neckline, hem and cuffs. Kept in cedar bag, no pilling.',
    category: 'Unisex',
    clothingType: 'Sweater',
    size: 'M',
    brand: 'H&M',
    brandTier: 'Fast Fashion',
    condition: 'Like New',
    estimatedValue: 32,
    images: [
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=80'
    ],
    owner: '663f1001a1b2c3d4e5f60004', // Emma
    location: {
      city: 'Queens',
      state: 'NY',
      postalCode: '11101',
      country: 'USA',
      coordinates: { lat: 40.7498, lng: -73.9389 }
    },
    status: 'available',
    isFeatured: false,
    isFlagged: false,
    tags: ['cashmere', 'knitwear', 'minimal', 'cozy'],
    createdAt: new Date('2024-04-12T16:20:00Z')
  }
];

const initialSwapRequests = [
  {
    _id: '663f3001a1b2c3d4e5f60201',
    requester: '663f1001a1b2c3d4e5f60003', // Liam
    owner: '663f1001a1b2c3d4e5f60004', // Emma
    targetListing: '663f2001a1b2c3d4e5f60106', // COS Trench Coat ($95)
    offeredListing: '663f2001a1b2c3d4e5f60103', // Patagonia Fleece ($65)
    status: 'negotiating',
    requesterNote: 'Hi Emma! I love your COS trench. Would you consider trading for my Patagonia sweater? Both are in pristine shape!',
    fairnessComparison: {
      targetValue: 95,
      offeredValue: 65,
      difference: 30,
      fairnessVerdict: 'Favors Target Owner'
    },
    exchangeMethod: 'local_meetup',
    meetupLocation: 'Bryant Park Reading Room entrance, Midtown Manhattan',
    courierTracking: {
      carrier: '',
      requesterTrackingCode: '',
      ownerTrackingCode: ''
    },
    agreementConfirmed: {
      requesterConfirmed: true,
      ownerConfirmed: false,
      confirmedAt: null
    },
    completionRating: {},
    createdAt: new Date('2024-04-13T10:00:00Z'),
    updatedAt: new Date('2024-04-14T11:00:00Z')
  },
  {
    _id: '663f3001a1b2c3d4e5f60202',
    requester: '663f1001a1b2c3d4e5f60005', // Noah
    owner: '663f1001a1b2c3d4e5f60002', // Sophia
    targetListing: '663f2001a1b2c3d4e5f60101', // Levi's Sherpa ($85)
    offeredListing: '663f2001a1b2c3d4e5f60107', // Carhartt Chore Coat ($80)
    status: 'pending',
    requesterNote: 'Hey Sophia, trading classic workwear! My Carhartt WIP chore jacket for your vintage sherpa. Values match almost exactly.',
    fairnessComparison: {
      targetValue: 85,
      offeredValue: 80,
      difference: 5,
      fairnessVerdict: 'Fair Swap'
    },
    exchangeMethod: 'local_meetup',
    meetupLocation: 'Brooklyn Bridge Park Pier 1',
    courierTracking: {
      carrier: '',
      requesterTrackingCode: '',
      ownerTrackingCode: ''
    },
    agreementConfirmed: {
      requesterConfirmed: false,
      ownerConfirmed: false,
      confirmedAt: null
    },
    completionRating: {},
    createdAt: new Date('2024-04-14T15:30:00Z'),
    updatedAt: new Date('2024-04-14T15:30:00Z')
  }
];

const initialMessages = [
  {
    _id: '663f4001a1b2c3d4e5f60301',
    swapRequestId: '663f3001a1b2c3d4e5f60201',
    sender: '663f1001a1b2c3d4e5f60003', // Liam
    content: 'Hi Emma! I sent a swap proposal offering my Patagonia Better Sweater for your COS trench coat. What do you think?',
    messageType: 'text',
    metadata: {},
    read: true,
    createdAt: new Date('2024-04-13T10:05:00Z')
  },
  {
    _id: '663f4001a1b2c3d4e5f60302',
    swapRequestId: '663f3001a1b2c3d4e5f60201',
    sender: '663f1001a1b2c3d4e5f60004', // Emma
    content: 'Hey Liam! The Patagonia sweater looks great, but since the trench coat was retail $240 and valued around $95, could you do a local meet-up in Manhattan so neither of us pays shipping?',
    messageType: 'text',
    metadata: {},
    read: true,
    createdAt: new Date('2024-04-13T11:20:00Z')
  },
  {
    _id: '663f4001a1b2c3d4e5f60303',
    swapRequestId: '663f3001a1b2c3d4e5f60201',
    sender: '663f1001a1b2c3d4e5f60003', // Liam
    content: 'Totally fair! We can meet up at Bryant Park outside the library. I have confirmed the swap agreement on my end!',
    messageType: 'agreement_proposal',
    metadata: { confirmed: true },
    read: true,
    createdAt: new Date('2024-04-14T09:30:00Z')
  }
];

const initialDisputes = [
  {
    _id: '663f5001a1b2c3d4e5f60401',
    swapRequestId: '663f3001a1b2c3d4e5f60201',
    reportedBy: '663f1001a1b2c3d4e5f60004', // Emma
    reportedUser: '663f1001a1b2c3d4e5f60003', // Liam
    reason: 'Item not as described',
    details: 'Sample dispute demonstration: Test dispute for admin review and resolution testing.',
    status: 'under_review',
    adminNotes: 'Investigating communication history and garment condition photos.',
    resolution: '',
    createdAt: new Date('2024-04-14T12:00:00Z')
  }
];

module.exports = {
  initialUsers,
  initialListings,
  initialSwapRequests,
  initialMessages,
  initialDisputes
};
