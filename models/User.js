const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name:       { type: String, required: true },
  email:      { type: String, required: true, unique: true },
  phone:      { type: String, required: true },
  password:   { type: String, required: true },
  college:    { type: String, required: true },
  department: { type: String },
  year:       { type: String, enum: ['1st', '2nd', '3rd', '4th'], required: true },
  verified:   { type: Boolean, default: false },
  collegeId:  { type: String },
  trustScore: { type: Number, default: 50 },
  totalRentals:   { type: Number, default: 0 },
  totalExchanges: { type: Number, default: 0 },
  totalSales:     { type: Number, default: 0 },
  rating:      { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  block: { type: String },
  room:  { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);