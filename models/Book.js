const mongoose = require('mongoose');

const BookSchema = new mongoose.Schema({
  title:   { type: String, required: true },
  author:  { type: String, required: true },
  edition: { type: String },
  subject: { type: String, required: true },
  condition: {
    type: String,
    enum: ['Excellent', 'Good', 'Fair', 'Poor'],
    required: true
  },
  conditionPercent: { type: Number },
  originalPrice:  { type: Number, required: true },
  exchangeValue:  { type: Number, required: true },
  action: {
    type: String,
    enum: ['rent', 'sell', 'exchange', 'all'],
    required: true
  },
  rentPrice: { type: Number },
  sellPrice: { type: Number },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: {
    type: String,
    enum: ['available', 'rented', 'sold', 'pending'],
    default: 'available'
  },
  photos:          [{ type: String }],
  description:     { type: String },
  hasDigitalNotes: { type: Boolean, default: false },
  digitalNotesUrl: [{ type: String }],
  location:    { type: String },
  views:       { type: Number, default: 0 },
  rentals:     { type: Number, default: 0 },
  rating:      { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Book', BookSchema);