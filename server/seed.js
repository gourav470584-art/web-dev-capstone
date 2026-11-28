// Run once: npm run seed  -> creates admin + sample mandi prices
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/User');
const MandiPrice = require('./models/MandiPrice');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  if (!(await User.findOne({ email: 'admin@farmdirect.com' })))
    await User.create({ name: 'Admin', email: 'admin@farmdirect.com', role: 'admin', password: await bcrypt.hash('admin123', 10) });
  const base = { wheat: 24, rice: 38, tomato: 20, onion: 18 };
  for (const [crop, p] of Object.entries(base))
    for (let i = 6; i >= 0; i--) {
      const date = new Date(); date.setHours(0, 0, 0, 0); date.setDate(date.getDate() - i);
      await MandiPrice.findOneAndUpdate({ crop, date }, { pricePerKg: +(p + (Math.random() * 4 - 2)).toFixed(1) }, { upsert: true });
    }
  console.log('Seeded. Admin login: admin@farmdirect.com / admin123');
  process.exit();
})();
