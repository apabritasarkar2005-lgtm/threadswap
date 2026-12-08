const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    },
    avatar: {
      type: String,
      default: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
    },
    bio: {
      type: String,
      default: 'Passionate about sustainable fashion and reducing textile waste.'
    },
    phone: {
      type: String,
      default: ''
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
    ecoImpact: {
      itemsSwapped: { type: Number, default: 0 },
      textileSavedKg: { type: Number, default: 0 }, // ~1.2kg per swapped garment
      co2SavedKg: { type: Number, default: 0 } // ~15kg CO2 saved per item reused
    },
    isSuspended: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
