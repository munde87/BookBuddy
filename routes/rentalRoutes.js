const express = require('express');
const router = express.Router();
const Rental = require('../models/Rental');
const Book   = require('../models/Book');
const User   = require('../models/User');
const { sendEmail, rentalConfirmationEmail, returnReminderEmail } = require('../utils/emailService');

// POST /api/rentals/create
router.post('/create', async (req, res) => {
  try {
    const { book, renter, owner, rentPrice, deposit, duration, startDate, endDate, pickupLocation, pickupTime } = req.body;

    const totalPaid = (rentPrice * duration) + Number(deposit);

    const rental = new Rental({
      book, renter, owner, rentPrice, deposit,
      totalPaid, duration, startDate, endDate,
      pickupLocation, pickupTime, status: 'active'
    });
    await rental.save();

    // Book status update
    await Book.findByIdAndUpdate(book, { status: 'rented', $inc: { rentals: 1 } });

    // Emails bhejo
    const renterUser = await User.findById(renter);
    const ownerUser  = await User.findById(owner);
    const bookData   = await Book.findById(book);

    await sendEmail(rentalConfirmationEmail(
      renterUser.email, renterUser.name,
      bookData.title, ownerUser.name,
      rentPrice, duration, startDate, endDate
    ));

    res.json({ success: true, rental });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// GET /api/rentals/user/:userId
router.get('/user/:userId', async (req, res) => {
  try {
    const rentals = await Rental.find({
      $or: [{ renter: req.params.userId }, { owner: req.params.userId }]
    })
    .populate('book', 'title author photos')
    .populate('renter', 'name phone college')
    .populate('owner', 'name phone college')
    .sort({ createdAt: -1 });

    res.json({ success: true, rentals });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// GET /api/rentals/:id
router.get('/:id', async (req, res) => {
  try {
    const rental = await Rental.findById(req.params.id)
      .populate('book')
      .populate('renter', '-password')
      .populate('owner', '-password');
    if (!rental) return res.json({ success: false, error: 'Rental not found' });
    res.json({ success: true, rental });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// PUT /api/rentals/:id/extend
router.put('/:id/extend', async (req, res) => {
  try {
    const { extraWeeks } = req.body;
    const rental = await Rental.findById(req.params.id);
    if (!rental) return res.json({ success: false, error: 'Rental not found' });

    const newEndDate = new Date(rental.endDate);
    newEndDate.setDate(newEndDate.getDate() + (extraWeeks * 7));

    rental.endDate   = newEndDate;
    rental.duration  += extraWeeks;
    rental.totalPaid += rental.rentPrice * extraWeeks;
    await rental.save();

    res.json({ success: true, rental });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// PUT /api/rentals/:id/return
router.put('/:id/return', async (req, res) => {
  try {
    const { returnCondition } = req.body;
    const rental = await Rental.findById(req.params.id);
    if (!rental) return res.json({ success: false, error: 'Rental not found' });

    const today    = new Date();
    const daysLate = Math.max(0, Math.floor((today - new Date(rental.endDate)) / (1000 * 60 * 60 * 24)));
    const lateFee  = daysLate * (rental.rentPrice * 0.1);

    rental.status          = 'returned';
    rental.returnedDate    = today;
    rental.returnCondition = returnCondition;
    rental.lateFee         = lateFee;
    await rental.save();

    await Book.findByIdAndUpdate(rental.book, { status: 'available' });

    res.json({ success: true, rental, lateFee, daysLate });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// POST /api/rentals/:id/remind
router.post('/:id/remind', async (req, res) => {
  try {
    const rental = await Rental.findById(req.params.id)
      .populate('renter')
      .populate('book', 'title');

    await sendEmail(returnReminderEmail(
      rental.renter.email,
      rental.renter.name,
      rental.book.title,
      rental.endDate
    ));

    res.json({ success: true, message: 'Reminder sent!' });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

module.exports = router;