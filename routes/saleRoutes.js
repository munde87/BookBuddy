const express = require('express');
const router  = express.Router();
const Sale = require('../models/Sale');
const Book = require('../models/Book');
const User = require('../models/User');
const { sendEmail, saleConfirmationEmail } = require('../utils/emailService');

// POST /api/sales/create
router.post('/create', async (req, res) => {
  try {
    const { book, seller, buyer, salePrice } = req.body;

    const platformFee = salePrice * 0.05;

    const sale = new Sale({ book, seller, buyer, salePrice, platformFee, paymentStatus: 'paid' });
    await sale.save();

    await Book.findByIdAndUpdate(book, { status: 'sold' });

    const sellerUser = await User.findById(seller);
    const buyerUser  = await User.findById(buyer);
    const bookData   = await Book.findById(book);

    await sendEmail(saleConfirmationEmail(
      sellerUser.email, sellerUser.name,
      bookData.title, salePrice, buyerUser.name
    ));

    res.json({ success: true, sale });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// GET /api/sales/user/:userId
router.get('/user/:userId', async (req, res) => {
  try {
    const sales = await Sale.find({
      $or: [{ seller: req.params.userId }, { buyer: req.params.userId }]
    })
    .populate('book', 'title author photos')
    .populate('seller', 'name college')
    .populate('buyer', 'name college')
    .sort({ createdAt: -1 });

    res.json({ success: true, sales });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// GET /api/sales/:id
router.get('/:id', async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id)
      .populate('book').populate('seller', '-password').populate('buyer', '-password');
    if (!sale) return res.json({ success: false, error: 'Sale not found' });
    res.json({ success: true, sale });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// PUT /api/sales/:id/transfer
router.put('/:id/transfer', async (req, res) => {
  try {
    const { transferLocation } = req.body;
    const sale = await Sale.findByIdAndUpdate(
      req.params.id,
      { transferStatus: 'completed', transferDate: new Date(), transferLocation },
      { new: true }
    );
    res.json({ success: true, sale });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// POST /api/sales/:id/rate
router.post('/:id/rate', async (req, res) => {
  try {
    const { userId, rating, comment } = req.body;
    const sale = await Sale.findById(req.params.id);

    if (sale.seller.toString() === userId) {
      sale.sellerRating  = rating;
      sale.sellerComment = comment;
    } else {
      sale.buyerRating  = rating;
      sale.buyerComment = comment;
    }
    await sale.save();

    res.json({ success: true, sale });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

module.exports = router;