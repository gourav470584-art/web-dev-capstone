const { Schema, model } = require('mongoose');
const s = new Schema({
  crop: { type: String, required: true, lowercase: true, trim: true },
  pricePerKg: { type: Number, required: true, min: 0 },
  date: { type: Date, required: true }   // stored at 00:00 of the day
}, { timestamps: true });
s.index({ crop: 1, date: 1 }, { unique: true });
module.exports = model('MandiPrice', s);
