const express = require('express');
const router = express.Router();
const requireAuth = require('./authMiddleware');

router.get('/info', (req, res) => {
  res.status(200).json({ message: 'Welcome stranger! This info is public.' });
});

router.get('/profile', requireAuth, async (req, res) => {
  res.status(200).json({
    id: req.user.id,
    email: req.user.email,
    created_at: req.user.created_at,
  });
});

router.get('/dashboard', requireAuth, async (req, res) => {
  res.status(200).json({ message: `Welcome to your dashboard, ${req.user.email}` });
});

module.exports = router;