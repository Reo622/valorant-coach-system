/**
 * 微信集成模块
 *
 * 支持三种模式：
 * 1. simulation - 模拟模式（测试用，不需要实际微信）
 * 2. wechaty   - 使用 Wechaty 框架（需要安装 wechaty + puppet）
 * 3. manual    - 手动模式（你自己在微信上回复，机器人只记录消息）
 *
 * 当前默认：manual 模式 + 本地消息模拟
 * 后续可以切换到 wechaty 实现真正的自动回复
 */

const EventEmitter = require('events');
const { handleIncomingMessage, handleNewFriend } = require('./index');

class WeChatBot extends EventEmitter {
  constructor(options = {}) {
    super();
    this.mode = options.mode || 'manual';
    this.running = false;
  }

  start() {
    this.running = true;
    console.log(`[微信机器人] 启动成功 (模式: ${this.mode})`);
    console.log('[微信机器人] 等待消息...');

    if (this.mode === 'simulation') {
      this._startSimulation();
    }
    // manual 模式下，通过 API 接口接收消息
    // 用户可以通过 POST /api/bot/simulate 模拟消息来测试规则
  }

  stop() {
    this.running = false;
    console.log('[微信机器人] 已停止');
  }

  // 处理来自微信的消息（由外部调用）
  processMessage(message) {
    if (!this.running) return null;
    const result = handleIncomingMessage(message);
    this.emit('message_processed', { message, result });
    return result;
  }

  // 模拟模式
  _startSimulation() {
    console.log('[模拟] 机器人已就绪，通过管理后台测试功能');
  }
}

// 单例
let botInstance = null;

function getBot() {
  if (!botInstance) {
    botInstance = new WeChatBot({ mode: process.env.WECHAT_MODE || 'manual' });
  }
  return botInstance;
}

module.exports = { WeChatBot, getBot };
