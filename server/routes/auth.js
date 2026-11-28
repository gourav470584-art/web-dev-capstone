const router = require('express').Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const sign = u => ({
  accessToken: jwt.sign({ id: u._id, role: u.role }, process.env.JWT_SECRET, { expiresIn: '15m' }),
  refreshToken: jwt.sign({ id: u._id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' })
});
const safe = u => ({ id: u._id, name: u.name, email: u.email, role: u.role, district: u.district });

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, district } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
    if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
    if (!['farmer', 'buyer'].includes(role)) return res.status(400).json({ message: 'Role must be farmer or buyer' }); // admin cannot self-register
    if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ message: 'Email already registered' });
    const user = await User.create({ name, email, role, district, password: await bcrypt.hash(password, 10) });
    const tokens = sign(user);
    user.refreshToken = tokens.refreshToken; await user.save();
    res.status(201).json({ ...tokens, user: safe(user) });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/login', async (req, res) => {
  try {
    const user = await User.findOne({ email: (req.body.email || '').toLowerCase() });
    if (!user || !(await bcrypt.compare(req.body.password || '', user.password)))
      return res.status(400).json({ message: 'Wrong email or password' });
    const tokens = sign(user);
    user.refreshToken = tokens.refreshToken; await user.save();
    res.json({ ...tokens, user: safe(user) });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(payload.id);
    if (!user || user.refreshToken !== refreshToken) return res.status(401).json({ message: 'Invalid refresh token' });
    res.json({ accessToken: sign(user).accessToken });
  } catch { res.status(401).json({ message: 'Invalid refresh token' }); }
});

router.post('/logout', async (req, res) => {
  try {
    const p = jwt.verify(req.body.refreshToken, process.env.JWT_REFRESH_SECRET);
    await User.findByIdAndUpdate(p.id, { refreshToken: null });
  } catch {}
  res.json({ message: 'Logged out' });
});

module.exports = router;
