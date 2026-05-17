const express = require('express');
const router = express.Router();
const bot = require('../bot');
const { auth } = require('./admin');

// 获取机器人状态
router.get('/status', auth, (req, res) => {
  res.json(bot.getStatus());
});

// 获取未匹配消息队列
router.get('/queue', auth, (req, res) => {
  const { handled } = req.query;
  const filter = {};
  if (handled === 'true') filter.handled = true;
  if (handled === 'false') filter.handled = false;
  res.json(bot.getUnmatchedQueue(filter));
});

// 标记消息为已处理
router.put('/queue/:id', auth, (req, res) => {
  bot.markHandled(req.params.id);
  res.json({ ok: true });
});

// 重新加载规则
router.post('/reload', auth, (req, res) => {
  const count = bot.reloadRules();
  res.json({ activeRules: count });
});

// 模拟测试消息（不需要实际微信）
router.post('/simulate', auth, (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: '请输入消息内容' });
  const result = bot.handleIncomingMessage({ text: message, from: '测试用户' });
  res.json(result);
});

module.exports = router;
