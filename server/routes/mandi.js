const router = require('express').Router();
const { protect, allow } = require('../middleware/auth');
const MandiPrice = require('../models/MandiPrice');

// Admin adds (or updates) the mandi price for a crop on a day
router.post('/', protect, allow('admin'), async (req, res) => {
  try {
    const { crop, pricePerKg, date } = req.body;
    const d = date ? new Date(date) : new Date();
    d.setHours(0, 0, 0, 0);
    const doc = await MandiPrice.findOneAndUpdate(
      { crop: String(crop).toLowerCase().trim(), date: d },
      { pricePerKg }, { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true });
    res.status(201).json(doc);
  } catch (e) { res.status(400).json({ message: e.message }); }
});

// UNIQUE TWIST: price-trend list per crop using aggregation
router.get('/trends', protect, async (req, res) => {
  const trends = await MandiPrice.aggregate([
    { $sort: { date: 1 } },
    { $group: {
        _id: '$crop',
        prices: { $push: { date: '$date', pricePerKg: '$pricePerKg' } },
        first: { $first: '$pricePerKg' },
        latest: { $last: '$pricePerKg' } } },
    { $addFields: {
        prices: { $slice: ['$prices', -7] },   // last 7 entries
        changePct: { $round: [{ $multiply: [{ $divide: [{ $subtract: ['$latest', '$first'] }, '$first'] }, 100] }, 1] } } },
    { $sort: { _id: 1 } }
  ]);
  res.json(trends);
});

module.exports = router;
