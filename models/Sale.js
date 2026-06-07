const mongoose = require('mongoose');

const SaleSchema = new mongoose.Schema({
  book:   { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  buyer:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  salePrice:   { type: Number, required: true },
  platformFee: { type: Number },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending'
  },
  paymentId:   { type: String },
  paymentDate: { type: Date },
  transferStatus: {
    type: String,
    enum: ['pending', 'transferred', 'completed'],
    default: 'pending'
  },
  transferDate:     { type: Date },
  transferLocation: { type: String },
  sellerRating:  { type: Number },
  buyerRating:   { type: Number },
  sellerComment: { type: String },
  buyerComment:  { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Sale', SaleSchema);