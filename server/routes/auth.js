// routes/auth.js
const express = require('express');
const router = express.Router();
const Admin = require('../models/Admin');

router.post('/adminlogin', async (req, res) => {
  try {
    const { username, password } = req.body;

    const admin = await Admin.findOne({ username });
    if (!admin) {
      return res.json({ status: 'error', message: 'Invalid username or password' });
    }

    if (password !== admin.password) {
      return res.json({ status: 'error', message: 'Invalid username or password' });
    }

    return res.json({ status: 'success', message: 'Login successful' });
  } catch (err) {
    console.error(err);
    return res.json({ status: 'error', message: 'Server error' });
  }
});

module.exports = router;
