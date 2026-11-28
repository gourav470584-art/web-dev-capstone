const { Schema, model } = require('mongoose');
module.exports = model('Order', new Schema({
  produce: { type: Schema.Types.ObjectId, ref: 'Produce', required: true },
  buyer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  farmer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  quantity: { type: Number, required: true, min: 1 },
  totalPrice: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'rejected', 'completed', 'cancelled'], default: 'pending' }
}, { timestamps: true }));
