const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/config');
const store = require('../services/store');

function signToken(userId) {
  return jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: '7d' });
}

async function register(req, res) {
  try {
    const { name, email, password, location, phone, bio } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and password.' });
    }

    const existingUser = await store.findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await store.createUser({
      name,
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: 'user',
      avatar: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80`,
      bio: bio || 'Passionate about sustainable fashion and circular wardrobe choices.',
      phone: phone || '',
      location: location || {
        city: 'New York',
        state: 'NY',
        postalCode: '10001',
        country: 'USA',
        coordinates: { lat: 40.7128, lng: -74.006 }
      }
    });

    const token = signToken(newUser._id);
    const safeUser = await store.findUserById(newUser._id);

    res.status(201).json({
      success: true,
      token,
      user: safeUser
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please enter both email and password.' });
    }

    const user = await store.findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (user.isSuspended) {
      return res.status(403).json({ success: false, message: 'This account has been suspended.' });
    }

    const token = signToken(user._id);
    const safeUser = await store.findUserById(user._id);

    res.status(200).json({
      success: true,
      token,
      user: safeUser
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
}

async function getProfile(req, res) {
  try {
    const user = await store.findUserById(req.user._id);
    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error retrieving profile.' });
  }
}

async function updateProfile(req, res) {
  try {
    const { name, bio, phone, avatar, location } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (bio !== undefined) updates.bio = bio;
    if (phone !== undefined) updates.phone = phone;
    if (avatar !== undefined) updates.avatar = avatar;
    if (location !== undefined) updates.location = location;

    const updated = await store.updateUser(req.user._id, updates);

    res.status(200).json({ success: true, user: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating profile.' });
  }
}

module.exports = {
  register,
  login,
  getProfile,
  updateProfile
};
