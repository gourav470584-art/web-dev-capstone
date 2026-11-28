const { Schema, model } = require('mongoose');
module.exports = model('Produce', new Schema({
  farmer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  crop: { type: String, required: true, lowercase: true, trim: true },
  quantity: { type: Number, required: true, min: 0 },      // kg
  pricePerKg: { type: Number, required: true, min: 0 },
  district: { type: String, required: true, lowercase: true, trim: true }
}, { timestamps: true }));
