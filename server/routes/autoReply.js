const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const db = require('../db');
const { auth } = require('./admin');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'reply-images');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// 图片上传
router.post('/upload', auth, (req, res) => {
  const chunks = [];
  req.on('data', chunk => chunks.push(chunk));
  req.on('end', () => {
    const buffer = Buffer.concat(chunks);
    // 从 content-type 边界解析文件
    const contentType = req.headers['content-type'] || '';
    const boundary = contentType.split('boundary=')[1];
    if (!boundary) {
      return res.status(400).json({ error: '不支持的上传方式，请使用 multipart/form-data' });
    }

    const boundaryMarker = `--${boundary}`;
    const content = buffer.toString('binary');
    const parts = content.split(boundaryMarker);

    const savedFiles = [];

    for (const part of parts) {
      if (!part.includes('Content-Disposition') || !part.includes('filename')) continue;

      const filenameMatch = part.match(/filename="([^"]*)"/);
      if (!filenameMatch) continue;

      const originalName = filenameMatch[1];
      const ext = path.extname(originalName) || '.png';
      const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}${ext}`;
      const filePath = path.join(UPLOAD_DIR, uniqueName);

      // 分离文件内容（跳过头部）
      const doubleCRLF = '\r\n\r\n';
      const doubleCRLFIndex = part.indexOf(doubleCRLF, part.indexOf('Content-Type'));
      if (doubleCRLFIndex === -1) continue;

      const fileContent = part.substring(doubleCRLFIndex + 4);
      // 去除末尾的 \r\n
      const cleanContent = fileContent.replace(/\r\n$/, '');

      fs.writeFileSync(filePath, Buffer.from(cleanContent, 'binary'));
      const url = `/uploads/reply-images/${uniqueName}`;
      savedFiles.push({ name: originalName, url });
    }

    if (savedFiles.length === 0) {
      return res.status(400).json({ error: '未接收到图片文件' });
    }

    res.json({ files: savedFiles });
  });
});

// 获取自动回复规则列表
router.get('/', auth, (req, res) => {
  const rules = db.findAll('auto_reply_rules');
  rules.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(rules);
});

// 添加规则
router.post('/', auth, (req, res) => {
  const { keywords, reply, images, enabled } = req.body;
  if (!keywords || (!reply && (!images || images.length === 0))) {
    return res.status(400).json({ error: '请填写关键词和回复内容/图片' });
  }
  const rule = db.insert('auto_reply_rules', {
    keywords: Array.isArray(keywords) ? keywords : keywords.split(',').map(k => k.trim()),
    reply: reply || '',
    images: images || [],
    enabled: enabled !== false,
  });
  res.json(rule);
});

// 更新规则
router.put('/:id', auth, (req, res) => {
  const { keywords, reply, images, enabled } = req.body;
  const updates = {};
  if (keywords) updates.keywords = Array.isArray(keywords) ? keywords : keywords.split(',').map(k => k.trim());
  if (reply !== undefined) updates.reply = reply;
  if (images !== undefined) updates.images = images;
  if (enabled !== undefined) updates.enabled = enabled;
  const rule = db.update('auto_reply_rules', req.params.id, updates);
  if (!rule) return res.status(404).json({ error: '未找到' });
  res.json(rule);
});

// 删除规则
router.delete('/:id', auth, (req, res) => {
  // 删除关联的图片文件
  const rule = db.findById('auto_reply_rules', req.params.id);
  if (rule && rule.images) {
    rule.images.forEach(img => {
      const filePath = path.join(__dirname, '..', img.url || img);
      if (fs.existsSync(filePath)) {
        try { fs.unlinkSync(filePath); } catch {}
      }
    });
  }
  db.remove('auto_reply_rules', req.params.id);
  res.json({ ok: true });
});

// 测试匹配
router.post('/test', auth, (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: '请输入测试消息' });
  const rules = db.findAll('auto_reply_rules').filter(r => r.enabled);
  for (const rule of rules) {
    for (const kw of rule.keywords) {
      if (message.toLowerCase().includes(kw.toLowerCase())) {
        return res.json({ matched: true, reply: rule.reply, images: rule.images || [], rule });
      }
    }
  }
  res.json({ matched: false });
});

// 朋友圈草稿
router.get('/moments', auth, (req, res) => {
  const drafts = db.findAll('moment_drafts');
  drafts.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(drafts);
});

router.post('/moments', auth, (req, res) => {
  const { content, images, scheduled_at, posted } = req.body;
  const draft = db.insert('moment_drafts', {
    content: content || '',
    images: images || [],
    scheduled_at: scheduled_at || '',
    posted: posted || false,
  });
  res.json(draft);
});

router.put('/moments/:id', auth, (req, res) => {
  const { content, images, scheduled_at, posted } = req.body;
  const updates = {};
  if (content !== undefined) updates.content = content;
  if (images !== undefined) updates.images = images;
  if (scheduled_at !== undefined) updates.scheduled_at = scheduled_at;
  if (posted !== undefined) updates.posted = posted;
  const draft = db.update('moment_drafts', req.params.id, updates);
  if (!draft) return res.status(404).json({ error: '未找到' });
  res.json(draft);
});

router.delete('/moments/:id', auth, (req, res) => {
  db.remove('moment_drafts', req.params.id);
  res.json({ ok: true });
});

module.exports = router;
