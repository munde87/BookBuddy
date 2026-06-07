const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { sendEmail, welcomeEmail } = require('../utils/emailService');

// POST /api/users/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, college, year, department } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.json({ success: false, error: 'Email already registered' });
    }

    const user = new User({ name, email, phone, password, college, year, department });
    await user.save();

    // Welcome email bhejo
    await sendEmail(welcomeEmail(email, name));

    res.json({ success: true, message: 'User registered!', user });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// POST /api/users/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user)             return res.json({ success: false, error: 'User not found' });
    if (user.password !== password) return res.json({ success: false, error: 'Wrong password' });

    res.json({ success: true, user });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// GET /api/users/:id
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.json({ success: false, error: 'User not found' });
    res.json({ success: true, user });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// PUT /api/users/:id
router.put('/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true }
    ).select('-password');
    res.json({ success: true, user });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// POST /api/users/:id/verify
router.post('/:id/verify', async (req, res) => {
  try {
    const { collegeId } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.json({ success: false, error: 'User not found' });

    user.verified  = true;
    user.collegeId = collegeId;
    user.trustScore = Math.min(100, user.trustScore + 20);
    await user.save();

    res.json({ success: true, user });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

module.exports = router;