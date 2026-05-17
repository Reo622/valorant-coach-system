const express = require('express');
const router = express.Router();
const db = require('../db');
const config = require('../config');
const { auth } = require('./admin');

// 计算佣金
function calcCommission(amount) {
  return Math.round(amount * config.COMMISSION_RATE * 100) / 100;
}

// 获取成交列表
router.get('/', auth, (req, res) => {
  const { page = 1, pageSize = 50, settled } = req.query;
  let deals = db.findAll('deals');
  if (settled === 'true') deals = deals.filter(d => d.settled);
  if (settled === 'false') deals = deals.filter(d => !d.settled);
  deals.sort((a, b) => new Date(b.deal_date) - new Date(a.deal_date));
  const total = deals.length;
  const start = (page - 1) * pageSize;
  const items = deals.slice(start, start + Number(pageSize));
  res.json({ items, total });
});

// 添加成交记录
router.post('/', auth, (req, res) => {
  const { lead_id, customer_name, order_amount, coach_name, service_type, deal_date, notes } = req.body;
  if (!customer_name || !order_amount) return res.status(400).json({ error: '请填写客户名和订单金额' });
  const deal = db.insert('deals', {
    lead_id: lead_id || '',
    customer_name,
    order_amount: Number(order_amount),
    commission_amount: calcCommission(Number(order_amount)),
    coach_name: coach_name || '',
    service_type: service_type || '',
    settled: false,
    deal_date: deal_date || new Date().toISOString().split('T')[0],
    notes: notes || '',
  });
  // 如果关联了线索，更新线索状态
  if (lead_id) {
    db.update('leads', lead_id, { status: '已成交' });
  }
  res.json(deal);
});

// 更新成交记录
router.put('/:id', auth, (req, res) => {
  const { settled, customer_name, order_amount, coach_name, service_type, deal_date, notes } = req.body;
  const updates = {};
  if (settled !== undefined) updates.settled = settled;
  if (customer_name !== undefined) updates.customer_name = customer_name;
  if (order_amount !== undefined) {
    updates.order_amount = Number(order_amount);
    updates.commission_amount = calcCommission(Number(order_amount));
  }
  if (coach_name !== undefined) updates.coach_name = coach_name;
  if (service_type !== undefined) updates.service_type = service_type;
  if (deal_date !== undefined) updates.deal_date = deal_date;
  if (notes !== undefined) updates.notes = notes;
  const deal = db.update('deals', req.params.id, updates);
  if (!deal) return res.status(404).json({ error: '未找到' });
  res.json(deal);
});

// 删除成交记录
router.delete('/:id', auth, (req, res) => {
  db.remove('deals', req.params.id);
  res.json({ ok: true });
});

// 佣金统计
router.get('/stats', auth, (req, res) => {
  const deals = db.findAll('deals');
  const now = new Date();
  const thisMonth = deals.filter(d => {
    const d2 = new Date(d.deal_date);
    return d2.getMonth() === now.getMonth() && d2.getFullYear() === now.getFullYear();
  });
  const totalAmount = thisMonth.reduce((s, d) => s + d.order_amount, 0);
  const totalCommission = thisMonth.reduce((s, d) => s + d.commission_amount, 0);
  const settledCommission = thisMonth.filter(d => d.settled).reduce((s, d) => s + d.commission_amount, 0);
  const pendingCommission = thisMonth.filter(d => !d.settled).reduce((s, d) => s + d.commission_amount, 0);

  // 按教练统计
  const byCoach = {};
  thisMonth.forEach(d => {
    const coach = d.coach_name || '未知';
    if (!byCoach[coach]) byCoach[coach] = { count: 0, total: 0, commission: 0 };
    byCoach[coach].count++;
    byCoach[coach].total += d.order_amount;
    byCoach[coach].commission += d.commission_amount;
  });

  res.json({
    thisMonth: {
      count: thisMonth.length,
      totalAmount,
      totalCommission,
      settledCommission,
      pendingCommission,
    },
    allTime: {
      count: deals.length,
      totalAmount: deals.reduce((s, d) => s + d.order_amount, 0),
      totalCommission: deals.reduce((s, d) => s + d.commission_amount, 0),
    },
    byCoach: Object.entries(byCoach).map(([name, data]) => ({ name, ...data })),
  });
});

module.exports = router;
