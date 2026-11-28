const router = require('express').Router();
const { protect, allow } = require('../middleware/auth');
const Order = require('../models/Order');
const Produce = require('../models/Produce');

// Buyer places an order
router.post('/', protect, allow('buyer'), async (req, res) => {
  try {
    const { produceId, quantity } = req.body;
    const p = await Produce.findById(produceId);
    if (!p) return res.status(404).json({ message: 'Produce not found' });
    const qty = Number(quantity);
    if (!qty || qty < 1) return res.status(400).json({ message: 'Enter a valid quantity' });
    if (qty > p.quantity) return res.status(400).json({ message: 'Only ' + p.quantity + ' kg available' });
    const order = await Order.create({
      produce: p._id, buyer: req.user.id, farmer: p.farmer, quantity: qty, totalPrice: qty * p.pricePerKg
    });
    res.status(201).json(order);
  } catch (e) { res.status(400).json({ message: e.message }); }
});

// Buyer sees own orders, farmer sees orders received
router.get('/mine', protect, allow('buyer', 'farmer'), async (req, res) => {
  const filter = req.user.role === 'buyer' ? { buyer: req.user.id } : { farmer: req.user.id };
  res.json(await Order.find(filter).sort('-createdAt')
    .populate('produce', 'crop pricePerKg district')
    .populate('buyer', 'name email').populate('farmer', 'name'));
});

// Status flow: pending -> confirmed | rejected ; confirmed -> completed ; buyer: pending -> cancelled
const flow = { pending: ['confirmed', 'rejected'], confirmed: ['completed'] };

router.patch('/:id/status', protect, allow('buyer', 'farmer'), async (req, res) => {
  const { status } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  if (req.user.role === 'buyer') {
    if (String(order.buyer) !== req.user.id || status !== 'cancelled' || order.status !== 'pending')
      return res.status(400).json({ message: 'Buyers can only cancel pending orders' });
  } else {
    if (String(order.farmer) !== req.user.id) return res.status(403).json({ message: 'Not your order' });
    if (!(flow[order.status] || []).includes(status))
      return res.status(400).json({ message: `Cannot go from ${order.status} to ${status}` });
    if (status === 'confirmed') {   // reduce stock atomically
      const upd = await Produce.updateOne({ _id: order.produce, quantity: { $gte: order.quantity } },
        { $inc: { quantity: -order.quantity } });
      if (!upd.modifiedCount) return res.status(400).json({ message: 'Not enough stock to confirm' });
    }
  }
  order.status = status; await order.save();
  res.json(order);
});

module.exports = router;
