const express = require('express');
const router  = express.Router();
const Book    = require('../models/Book');
const { uploadBookImages, uploadBookNotes, uploadToCloudinary, cloudinary } = require('../config/cloudinary');

// POST /api/books/create
router.post('/create', uploadBookImages.array('photos', 5), async (req, res) => {
  try {
    const {
      title, author, edition, subject,
      condition, conditionPercent,
      originalPrice, exchangeValue,
      action, rentPrice, sellPrice,
      owner, description, location
    } = req.body;

    // Cloudinary pe images upload karo
    let photoUrls = [];
    if (req.files && req.files.length > 0) {
      const uploadPromises = req.files.map(file =>
        uploadToCloudinary(file.buffer, 'bookbuddy/books', 'image')
      );
      photoUrls = await Promise.all(uploadPromises);
    }

    const book = new Book({
      title, author, edition, subject,
      condition,
      conditionPercent: conditionPercent || null,
      originalPrice,
      exchangeValue: exchangeValue || Math.round(originalPrice * 0.85),
      action,
      rentPrice:  rentPrice  || null,
      sellPrice:  sellPrice  || null,
      owner,
      description,
      location,
      photos: photoUrls
    });

    await book.save();
    res.json({ success: true, book });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// POST /api/books/:id/upload-notes
router.post('/:id/upload-notes', uploadBookNotes.array('notes', 3), async (req, res) => {
  try {
    let noteUrls = [];
    if (req.files && req.files.length > 0) {
      const uploadPromises = req.files.map(file =>
        uploadToCloudinary(file.buffer, 'bookbuddy/notes', 'raw')
      );
      noteUrls = await Promise.all(uploadPromises);
    }

    const book = await Book.findByIdAndUpdate(
      req.params.id,
      { hasDigitalNotes: true, digitalNotesUrl: noteUrls },
      { new: true }
    );

    res.json({ success: true, book });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// GET /api/books
router.get('/', async (req, res) => {
  try {
    const { action, subject, condition, minPrice, maxPrice, search } = req.query;
    let query = { status: 'available' };

    if (action)    query.action    = action;
    if (subject)   query.subject   = subject;
    if (condition) query.condition = condition;
    if (minPrice || maxPrice) {
      query.rentPrice = {};
      if (minPrice) query.rentPrice.$gte = Number(minPrice);
      if (maxPrice) query.rentPrice.$lte = Number(maxPrice);
    }
    if (search) {
      query.$or = [
        { title:   { $regex: search, $options: 'i' } },
        { author:  { $regex: search, $options: 'i' } },
        { subject: { $regex: search, $options: 'i' } }
      ];
    }

    const books = await Book.find(query)
      .populate('owner', 'name college trustScore rating')
      .sort({ createdAt: -1 });

    res.json({ success: true, books });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// GET /api/books/:id
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    ).populate('owner', 'name college phone trustScore rating block room');

    if (!book) return res.json({ success: false, error: 'Book not found' });
    res.json({ success: true, book });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// PUT /api/books/:id
router.put('/:id', uploadBookImages.array('photos', 5), async (req, res) => {
  try {
    const updateData = { ...req.body };

    if (req.files && req.files.length > 0) {
      const uploadPromises = req.files.map(file =>
        uploadToCloudinary(file.buffer, 'bookbuddy/books', 'image')
      );
      const newPhotoUrls = await Promise.all(uploadPromises);
      const book = await Book.findById(req.params.id);
      updateData.photos = [...(book.photos || []), ...newPhotoUrls];
    }

    const book = await Book.findByIdAndUpdate(req.params.id, updateData, { new: true });
    res.json({ success: true, book });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// DELETE /api/books/:id
router.delete('/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.json({ success: false, error: 'Book not found' });

    // Cloudinary se images delete karo
    for (const photoUrl of book.photos) {
      const parts    = photoUrl.split('/');
      const filename = parts[parts.length - 1].split('.')[0];
      const publicId = `bookbuddy/books/${filename}`;
      await cloudinary.uploader.destroy(publicId);
    }

    await Book.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Book deleted' });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

module.exports = router;