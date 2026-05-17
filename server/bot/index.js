const { matchMessage, getFriendWelcome } = require('./messageHandler');
const db = require('../db');

// 未匹配消息队列（供人工处理）
let unmatchedQueue = [];

function addToQueue(message) {
  unmatchedQueue.push({
    id: require('uuid').v4(),
    message,
    timestamp: new Date().toISOString(),
    handled: false,
  });
  // 只保留最近500条
  if (unmatchedQueue.length > 500) {
    unmatchedQueue = unmatchedQueue.slice(-500);
  }
}

// 处理收到的消息
function handleIncomingMessage(message) {
  const result = matchMessage(message.text || message.content || '');

  if (result.matched) {
    return {
      action: 'auto_reply',
      reply: result.reply,
      images: result.images || [],
      rule: result.rule?.keywords?.join(', '),
    };
  }

  // 未匹配，加入队列等待人工处理
  addToQueue({
    from: message.from || message.sender || '未知',
    text: message.text || message.content || '',
    time: new Date().toISOString(),
  });

  return {
    action: 'notify_human',
    reply: null,
    reason: '未匹配关键词',
  };
}

// 处理新好友
function handleNewFriend(friend) {
  return {
    action: 'auto_reply',
    reply: getFriendWelcome(),
    accept: true,
  };
}

// 获取待处理消息队列
function getUnmatchedQueue(filter = {}) {
  let queue = [...unmatchedQueue];
  if (filter.handled !== undefined) {
    queue = queue.filter(m => m.handled === filter.handled);
  }
  return queue;
}

// 标记消息为已处理
function markHandled(messageId) {
  const msg = unmatchedQueue.find(m => m.id === messageId);
  if (msg) msg.handled = true;
}

// 重新加载规则（规则变更时调用）
function reloadRules() {
  // messageHandler每次匹配都会重新加载，这里不需要做额外的操作
  return db.findAll('auto_reply_rules').filter(r => r.enabled).length;
}

// 获取状态
function getStatus() {
  const rules = db.findAll('auto_reply_rules');
  return {
    activeRules: rules.filter(r => r.enabled).length,
    totalRules: rules.length,
    queuedMessages: unmatchedQueue.filter(m => !m.handled).length,
    uptime: process.uptime(),
  };
}

module.exports = {
  handleIncomingMessage,
  handleNewFriend,
  getUnmatchedQueue,
  markHandled,
  reloadRules,
  getStatus,
};
