const router = require('express').Router();
const { protect, allow } = require('../middleware/auth');
const Produce = require('../models/Produce');

// Browse listings. UNIQUE TWIST: $lookup the latest mandi price per crop and add an above/below tag.
router.get('/', protect, async (req, res) => {
  const match = { quantity: { $gt: 0 } };
  if (req.query.crop) match.crop = req.query.crop.toLowerCase().trim();
  if (req.query.district) match.district = req.query.district.toLowerCase().trim();

  const listings = await Produce.aggregate([
    { $match: match },
    { $lookup: {
        from: 'mandiprices',
        let: { c: '$crop' },
        pipeline: [
          { $match: { $expr: { $eq: ['$crop', '$$c'] } } },
          { $sort: { date: -1 } }, { $limit: 1 }
        ],
        as: 'mandi' } },
    { $lookup: { from: 'users', localField: 'farmer', foreignField: '_id', as: 'farmerInfo' } },
    { $addFields: {
        mandiPrice: { $arrayElemAt: ['$mandi.pricePerKg', 0] },
        farmerName: { $arrayElemAt: ['$farmerInfo.name', 0] } } },
    { $addFields: {
        priceTag: { $cond: [{ $not: ['$mandiPrice'] }, 'no-mandi-price',
          { $cond: [{ $gt: ['$pricePerKg', '$mandiPrice'] }, 'above',
            { $cond: [{ $lt: ['$pricePerKg', '$mandiPrice'] }, 'below', 'equal'] }] }] } } },
    { $project: { mandi: 0, farmerInfo: 0 } },
    { $sort: { createdAt: -1 } }
  ]);
  res.json(listings);
});

router.get('/mine', protect, allow('farmer'), async (req, res) =>
  res.json(await Produce.find({ farmer: req.user.id }).sort('-createdAt')));

router.post('/', protect, allow('farmer'), async (req, res) => {
  try {
    const { crop, quantity, pricePerKg, district } = req.body;
    res.status(201).json(await Produce.create({ crop, quantity, pricePerKg, district, farmer: req.user.id }));
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.put('/:id', protect, allow('farmer'), async (req, res) => {
  const { quantity, pricePerKg } = req.body;
  const p = await Produce.findOneAndUpdate({ _id: req.params.id, farmer: req.user.id },
    { quantity, pricePerKg }, { new: true, runValidators: true });
  p ? res.json(p) : res.status(404).json({ message: 'Not found' });
});

router.delete('/:id', protect, allow('farmer'), async (req, res) => {
  const p = await Produce.findOneAndDelete({ _id: req.params.id, farmer: req.user.id });
  p ? res.json({ message: 'Deleted' }) : res.status(404).json({ message: 'Not found' });
});

module.exports = router;
