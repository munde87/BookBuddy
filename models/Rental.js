const mongoose = require('mongoose');

const RentalSchema = new mongoose.Schema({
  book:   { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  renter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  owner:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rentPrice: { type: Number, required: true },
  deposit:   { type: Number, required: true },
  totalPaid: { type: Number, required: true },
  duration:  { type: Number, required: true },
  startDate: { type: Date, required: true },
  endDate:   { type: Date, required: true },
  status: {
    type: String,
    enum: ['pending', 'active', 'returned', 'late', 'cancelled'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending'
  },
  paymentId:       { type: String },
  returnedDate:    { type: Date },
  returnCondition: { type: String },
  lateFee:          { type: Number, default: 0 },
  depositRefunded:  { type: Boolean, default: false },
  pickupLocation:  { type: String },
  pickupTime:      { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Rental', RentalSchema);