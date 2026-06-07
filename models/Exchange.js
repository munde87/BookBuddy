const mongoose = require('mongoose');

const ExchangeSchema = new mongoose.Schema({
  userA: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userB: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  booksA: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Book' }],
  booksB: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Book' }],
  totalValueA:     { type: Number, required: true },
  totalValueB:     { type: Number, required: true },
  valueDifference: { type: Number },
  moneyAdjustment: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'completed', 'cancelled'],
    default: 'pending'
  },
  meetupLocation:  { type: String },
  meetupTime:      { type: String },
  meetupConfirmed: { type: Boolean, default: false },
  completedDate:   { type: Date },
  userAReceived:   { type: Boolean, default: false },
  userBReceived:   { type: Boolean, default: false },
  userARating:  { type: Number },
  userBRating:  { type: Number },
  userAComment: { type: String },
  userBComment: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Exchange', ExchangeSchema);