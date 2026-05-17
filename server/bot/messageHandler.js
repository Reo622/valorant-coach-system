const db = require('../db');

// 加载所有启用的关键词规则
function loadRules() {
  return db.findAll('auto_reply_rules').filter(r => r.enabled);
}

// 匹配消息
function matchMessage(message) {
  const rules = loadRules();
  const text = message.toLowerCase().trim();
  for (const rule of rules) {
    for (const kw of rule.keywords) {
      if (text.includes(kw.toLowerCase().trim())) {
        return {
          matched: true,
          reply: rule.reply || '',
          images: rule.images || [],
          rule,
        };
      }
    }
  }
  return { matched: false, reply: null, images: [], rule: null };
}

// 欢迎语（新好友通过时发送）
function getWelcomeMessage() {
  const pageContent = db.findById('page_content', 'main');
  const wechatId = pageContent?.wechat_id || '';
  return `兄弟你好！欢迎了解无畏契约陪练 🏆
👉 服务介绍 & 价目表：https://excluded-lake-bids-adipex.trycloudflare.com
👉 教练均神话赋能段位
👉 首次体验8折优惠

有什么问题可以直接问我，我看到会回你～`;
}

// 检查是否有新朋友（通过好友申请时的欢迎语）
function getFriendWelcome() {
  return getWelcomeMessage();
}

module.exports = {
  loadRules,
  matchMessage,
  getWelcomeMessage,
  getFriendWelcome,
};
