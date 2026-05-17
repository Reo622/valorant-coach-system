const express = require('express');
const router = express.Router();
const db = require('../db');
const { auth } = require('./admin');

// 公开：提交留资
router.post('/', (req, res) => {
  const { name, wechat_id, phone, service_interest, target_rank, source } = req.body;
  if (!wechat_id) return res.status(400).json({ error: '请填写微信号' });
  const lead = db.insert('leads', {
    name: name || '',
    wechat_id,
    phone: phone || '',
    service_interest: service_interest || '',
    target_rank: target_rank || '',
    source: source || '其他',
    status: '新线索',
    notes: '',
  });
  res.json(lead);
});

// 管理后台：获取线索列表
router.get('/', auth, (req, res) => {
  const { status, source, page = 1, pageSize = 50 } = req.query;
  let leads = db.findAll('leads');
  if (status) leads = leads.filter(l => l.status === status);
  if (source) leads = leads.filter(l => l.source === source);
  leads.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  const total = leads.length;
  const start = (page - 1) * pageSize;
  const items = leads.slice(start, start + Number(pageSize));
  res.json({ items, total });
});

// 管理后台：更新线索
router.put('/:id', auth, (req, res) => {
  const { status, notes, name, wechat_id, phone, service_interest, target_rank, source } = req.body;
  const updates = {};
  if (status) updates.status = status;
  if (notes !== undefined) updates.notes = notes;
  if (name !== undefined) updates.name = name;
  if (wechat_id !== undefined) updates.wechat_id = wechat_id;
  if (phone !== undefined) updates.phone = phone;
  if (service_interest !== undefined) updates.service_interest = service_interest;
  if (target_rank !== undefined) updates.target_rank = target_rank;
  if (source !== undefined) updates.source = source;
  const lead = db.update('leads', req.params.id, updates);
  if (!lead) return res.status(404).json({ error: '未找到' });
  res.json(lead);
});

// 管理后台：删除线索
router.delete('/:id', auth, (req, res) => {
  db.remove('leads', req.params.id);
  res.json({ ok: true });
});

// 管理后台：统计数据
router.get('/stats', auth, (req, res) => {
  const leads = db.findAll('leads');
  const now = new Date();
  const thisMonth = leads.filter(l => {
    const d = new Date(l.created_at);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  res.json({
    total: leads.length,
    thisMonth: thisMonth.length,
    byStatus: {
      newLeads: leads.filter(l => l.status === '新线索').length,
      contacted: leads.filter(l => l.status === '已联系').length,
      inGroup: leads.filter(l => l.status === '已拉群').length,
      deal: leads.filter(l => l.status === '已成交').length,
      lost: leads.filter(l => l.status === '已流失').length,
    },
    bySource: {
      douyin: leads.filter(l => l.source === '抖音').length,
      kuaishou: leads.filter(l => l.source === '快手').length,
      wechat: leads.filter(l => l.source === '朋友圈').length,
      referral: leads.filter(l => l.source === '朋友推荐').length,
      other: leads.filter(l => l.source === '其他').length,
    }
  });
});

module.exports = router;
