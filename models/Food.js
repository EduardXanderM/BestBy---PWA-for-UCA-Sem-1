const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  barcode: { type: String, trim: true },
  quantity: { type: Number, default: 1, min: 1 },
  category: { type: String, default: 'Other' },
  expiryDate: { type: Date, required: true },
  notes: { type: String, trim: true },
  image: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Food', foodSchema);