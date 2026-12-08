const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    category: {
      type: String,
      required: true,
      enum: ['Women', 'Men', 'Unisex', 'Kids', 'Outerwear', 'Footwear', 'Accessories']
    },
    clothingType: {
      type: String,
      required: true,
      enum: ['T-Shirt', 'Jeans', 'Jacket', 'Dress', 'Sweater', 'Hoodie', 'Pants', 'Skirt', 'Shoes', 'Bag', 'Other']
    },
    size: {
      type: String,
      required: true,
      enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size', 'Shoe 6', 'Shoe 7', 'Shoe 8', 'Shoe 9', 'Shoe 10', 'Shoe 11']
    },
    brand: {
      type: String,
      required: true
    },
    brandTier: {
      type: String,
      enum: ['Luxury', 'Premium', 'High Street', 'Fast Fashion', 'Vintage'],
      default: 'High Street'
    },
    condition: {
      type: String,
      required: true,
      enum: ['Brand New with Tags', 'Like New', 'Gently Used', 'Well Worn']
    },
    estimatedValue: {
      type: Number,
      required: true,
      min: 1
    },
    images: [
      {
        type: String,
        required: true
      }
    ],
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    location: {
      city: { type: String, default: 'New York' },
      state: { type: String, default: 'NY' },
      postalCode: { type: String, default: '10001' },
      country: { type: String, default: 'USA' },
      coordinates: {
        lat: { type: Number, default: 40.7128 },
        lng: { type: Number, default: -74.006 }
      }
    },
    status: {
      type: String,
      enum: ['available', 'swap_pending', 'swapped', 'reserved'],
      default: 'available'
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    isFlagged: {
      type: Boolean,
      default: false
    },
    tags: [String]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Listing', listingSchema);
