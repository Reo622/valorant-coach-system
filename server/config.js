module.exports = {
  PORT: process.env.PORT || 3001,
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'admin123',
  JWT_SECRET: process.env.JWT_SECRET || 'valorant-coach-secret-key',
  // 你的16%佣金比例
  COMMISSION_RATE: 0.16,
  // 默认页面内容
  DEFAULT_PAGE_CONTENT: {
    hero: {
      title: '无畏契约手游 · 专业陪练',
      subtitle: '神话赋能教练 | 不满意退 | 随时可约',
    },
    services: [
      { id: 'boost', name: '段位代打', icon: '⚡', desc: '高效上分，安全不封号' },
      { id: 'coach', name: '陪练上分', icon: '🔥', desc: '1对1带你上分' },
      { id: 'teach', name: '1v1教学', icon: '🎓', desc: '英雄专精/地图思路' },
    ],
    wechat_qr: '',
    wechat_id: '你的微信号',
  }
};
