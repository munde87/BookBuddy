const express = require('express');
const router  = express.Router();
const Exchange = require('../models/Exchange');
const Book     = require('../models/Book');
const User     = require('../models/User');
const { sendEmail, exchangeProposalEmail } = require('../utils/emailService');

// POST /api/exchanges/create
router.post('/create', async (req, res) => {
  try {
    const { userA, userB, booksA, booksB, totalValueA, totalValueB, meetupLocation, meetupTime } = req.body;

    const valueDifference  = Math.abs(totalValueA - totalValueB);
    const moneyAdjustment  = valueDifference > 50 ? valueDifference : 0;

    const exchange = new Exchange({
      userA, userB, booksA, booksB,
      totalValueA, totalValueB,
      valueDifference, moneyAdjustment,
      meetupLocation, meetupTime
    });
    await exchange.save();

    // Email to userB
    const userAData = await User.findById(userA);
    const userBData = await User.findById(userB);
    const bookNames = await Book.find({ _id: { $in: booksA } }).select('title');
    const bookList  = bookNames.map(b => b.title).join(', ');

    await sendEmail(exchangeProposalEmail(
      userBData.email, userBData.name,
      userAData.name,  bookList
    ));

    res.json({ success: true, exchange });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// GET /api/exchanges/user/:userId
router.get('/user/:userId', async (req, res) => {
  try {
    const exchanges = await Exchange.find({
      $or: [{ userA: req.params.userId }, { userB: req.params.userId }]
    })
    .populate('booksA', 'title author photos')
    .populate('booksB', 'title author photos')
    .populate('userA', 'name college')
    .populate('userB', 'name college')
    .sort({ createdAt: -1 });

    res.json({ success: true, exchanges });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// GET /api/exchanges/:id
router.get('/:id', async (req, res) => {
  try {
    const exchange = await Exchange.findById(req.params.id)
      .populate('booksA').populate('booksB')
      .populate('userA', '-password').populate('userB', '-password');
    if (!exchange) return res.json({ success: false, error: 'Exchange not found' });
    res.json({ success: true, exchange });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// PUT /api/exchanges/:id/accept
router.put('/:id/accept', async (req, res) => {
  try {
    const exchange = await Exchange.findByIdAndUpdate(
      req.params.id,
      { status: 'accepted', meetupConfirmed: true },
      { new: true }
    );
    // Mark books as pending
    await Book.updateMany({ _id: { $in: [...exchange.booksA, ...exchange.booksB] } }, { status: 'pending' });
    res.json({ success: true, exchange });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// PUT /api/exchanges/:id/reject
router.put('/:id/reject', async (req, res) => {
  try {
    const exchange = await Exchange.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected' },
      { new: true }
    );
    res.json({ success: true, exchange });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// PUT /api/exchanges/:id/complete
router.put('/:id/complete', async (req, res) => {
  try {
    const exchange = await Exchange.findByIdAndUpdate(
      req.params.id,
      { status: 'completed', completedDate: new Date(), userAReceived: true, userBReceived: true },
      { new: true }
    );
    // Mark books as sold/exchanged
    await Book.updateMany({ _id: { $in: [...exchange.booksA, ...exchange.booksB] } }, { status: 'sold' });
    res.json({ success: true, exchange });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// POST /api/exchanges/:id/rate
router.post('/:id/rate', async (req, res) => {
  try {
    const { userId, rating, comment } = req.body;
    const exchange = await Exchange.findById(req.params.id);

    if (exchange.userA.toString() === userId) {
      exchange.userARating  = rating;
      exchange.userAComment = comment;
    } else {
      exchange.userBRating  = rating;
      exchange.userBComment = comment;
    }
    await exchange.save();

    res.json({ success: true, exchange });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

module.exports = router;