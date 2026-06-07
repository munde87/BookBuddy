const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  sender:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  book:     { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
  text:     { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  read:      { type: Boolean, default: false },
  type: {
    type: String,
    enum: ['text', 'image', 'location'],
    default: 'text'
  },
  sharedPhoneNumber: { type: String }
});

module.exports = mongoose.model('Message', MessageSchema);