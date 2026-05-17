const express = require('express');
const router = express.Router();
const db = require('../db');
const { auth } = require('./admin');

// 获取文案模板列表
router.get('/', auth, (req, res) => {
  const { category } = req.query;
  let templates = db.findAll('content_templates');
  if (category) templates = templates.filter(t => t.category === category);
  templates.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(templates);
});

// 添加文案模板
router.post('/', auth, (req, res) => {
  const { category, template_text, hashtags } = req.body;
  if (!template_text) return res.status(400).json({ error: '请填写模板内容' });
  const template = db.insert('content_templates', {
    category: category || '其他',
    template_text,
    hashtags: hashtags || '',
  });
  res.json(template);
});

// 更新文案模板
router.put('/:id', auth, (req, res) => {
  const { category, template_text, hashtags } = req.body;
  const updates = {};
  if (category) updates.category = category;
  if (template_text) updates.template_text = template_text;
  if (hashtags !== undefined) updates.hashtags = hashtags;
  const template = db.update('content_templates', req.params.id, updates);
  if (!template) return res.status(404).json({ error: '未找到' });
  res.json(template);
});

// 删除文案模板
router.delete('/:id', auth, (req, res) => {
  db.remove('content_templates', req.params.id);
  res.json({ ok: true });
});

// 生成配文（替换占位符）
router.post('/generate', auth, (req, res) => {
  const { template_id, variables } = req.body;
  const template = db.findById('content_templates', template_id);
  if (!template) return res.status(404).json({ error: '模板不存在' });
  let text = template.template_text;
  let hashtags = template.hashtags;
  if (variables) {
    Object.entries(variables).forEach(([key, value]) => {
      text = text.replace(new RegExp(`\\{${key}\\}`, 'g'), value);
      hashtags = hashtags.replace(new RegExp(`\\{${key}\\}`, 'g'), value);
    });
  }
  res.json({ text, hashtags, full: text + '\n\n' + hashtags });
});

module.exports = router;
