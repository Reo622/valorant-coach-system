const express = require('express');
const router = express.Router();
const db = require('../db');
const config = require('../config');
const { auth } = require('./admin');

// 公开：获取页面内容（给H5用的）
router.get('/', (req, res) => {
  let content = db.findById('page_content', 'main');
  if (!content) {
    content = db.insert('page_content', {
      id: 'main',
      ...config.DEFAULT_PAGE_CONTENT
    });
  }
  res.json(content);
});

// 管理后台：更新页面内容
router.put('/', auth, (req, res) => {
  const updates = req.body;
  delete updates.id;
  delete updates.created_at;
  const content = db.update('page_content', 'main', updates);
  if (!content) {
    const created = db.insert('page_content', { id: 'main', ...config.DEFAULT_PAGE_CONTENT, ...updates });
    return res.json(created);
  }
  res.json(content);
});

module.exports = router;
