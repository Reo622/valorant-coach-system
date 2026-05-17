const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const config = require('../config');

router.post('/login', (req, res) => {
  const { password } = req.body;
  if (password === config.ADMIN_PASSWORD) {
    const token = jwt.sign({ role: 'admin' }, config.JWT_SECRET, { expiresIn: '30d' });
    return res.json({ token });
  }
  res.status(401).json({ error: '密码错误' });
});

const auth = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: '未登录' });
  try {
    req.user = jwt.verify(token, config.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: '登录过期' });
  }
};

module.exports = { router, auth };
