const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const db = require('../db');
const { auth } = require('./admin');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

// 确保上传目录存在
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// 获取素材列表
router.get('/', auth, (req, res) => {
  const { type, coach_name, used } = req.query;
  let materials = db.findAll('materials');
  if (type) materials = materials.filter(m => m.type === type);
  if (coach_name) materials = materials.filter(m => m.coach_name === coach_name);
  if (used === 'true') materials = materials.filter(m => m.used);
  if (used === 'false') materials = materials.filter(m => !m.used);
  materials.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(materials);
});

// 上传素材
router.post('/', auth, (req, res) => {
  // 素材记录通过JSON body创建（实际文件通过multer中间件处理）
  const { type, coach_name, description } = req.body;
  const material = db.insert('materials', {
    type: type || '图片',
    file_name: req.body.file_name || '',
    file_url: req.body.file_url || '',
    coach_name: coach_name || '',
    description: description || '',
    used: false,
  });
  res.json(material);
});

// 更新素材
router.put('/:id', auth, (req, res) => {
  const { used, description, coach_name } = req.body;
  const updates = {};
  if (used !== undefined) updates.used = used;
  if (description !== undefined) updates.description = description;
  if (coach_name !== undefined) updates.coach_name = coach_name;
  const material = db.update('materials', req.params.id, updates);
  if (!material) return res.status(404).json({ error: '未找到' });
  res.json(material);
});

// 删除素材
router.delete('/:id', auth, (req, res) => {
  const material = db.findById('materials', req.params.id);
  if (material && material.file_url) {
    const filePath = path.join(UPLOAD_DIR, material.file_name);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
  db.remove('materials', req.params.id);
  res.json({ ok: true });
});

module.exports = router;
