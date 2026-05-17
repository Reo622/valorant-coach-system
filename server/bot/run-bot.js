/**
 * 微信机器人启动脚本
 *
 * 使用方式：
 *   node server/bot/run-bot.js
 *
 * 依赖 wechaty (已安装)
 * 如果 puppet 不可用，自动降级为手动模式
 */

const { handleIncomingMessage, getFriendWelcome } = require('./messageHandler');

let bot;
let running = false;

async function startBot() {
  console.log('[微信机器人] 正在启动...\n');

  try {
    // 尝试加载 wechaty
    const { WechatyBuilder } = require('wechaty');

    bot = WechatyBuilder.build({
      name: 'valorant-coach-bot',
      puppet: 'wechaty-puppet-wechat4u', // 免费 puppet，基于 web WeChat
      puppetOptions: {
        uos: true,
      },
    });

    // 扫码登录事件
    bot.on('scan', (qrcode, status) => {
      console.log('\n========================================');
      console.log('📱 请用微信扫描二维码登录');
      console.log('========================================');
      console.log(`扫码状态: ${status}`);
      console.log(`二维码链接: https://wechaty.js.org/qrcode/${encodeURIComponent(qrcode)}`);
      console.log('');
    });

    // 登录成功
    bot.on('login', (user) => {
      console.log(`\n✅ 微信已登录: ${user.name()}`);
      console.log('[机器人] 自动回复已开启\n');
      running = true;
    });

    // 收到消息
    bot.on('message', async (msg) => {
      if (!running) return;
      if (msg.self()) return; // 忽略自己发的

      const text = msg.text();
      if (!text) return;

      const contact = msg.talker();
      const senderName = contact.name();
      const room = msg.room();

      // 群消息暂时不处理
      if (room) return;

      console.log(`[收到] ${senderName}: ${text}`);

      const result = handleIncomingMessage({ text, from: senderName });

      if (result.action === 'auto_reply') {
        console.log(`[自动回复] → ${(result.reply || '').substring(0, 50)}...`);
        // 发送文字
        if (result.reply) {
          await msg.say(result.reply);
        }
        // 发送图片
        if (result.images && result.images.length > 0) {
          const { FileBox } = require('file-box');
          for (const img of result.images) {
            const imgUrl = typeof img === 'string' ? img : img.url;
            const imgPath = imgUrl.startsWith('/uploads') ? require('path').join(__dirname, '..', imgUrl) : imgUrl;
            try {
              const fileBox = FileBox.fromFile(imgPath);
              await msg.say(fileBox);
            } catch (err) {
              console.log(`[图片发送失败] ${imgUrl}: ${err.message}`);
            }
          }
        }
      } else {
        console.log(`[未匹配] 等待人工回复`);
      }
    });

    // 好友请求
    bot.on('friendship', async (friendship) => {
      if (friendship.type() === 2) { // receive
        await friendship.accept();
        console.log(`[新好友] 已自动通过: ${friendship.contact().name()}`);
        // 发送欢迎语
        setTimeout(async () => {
          const welcome = getFriendWelcome();
          await friendship.contact().say(welcome);
          console.log('[新好友] 已发送欢迎语');
        }, 2000);
      }
    });

    // 登出
    bot.on('logout', (user) => {
      console.log(`[微信] ${user.name()} 已退出`);
      running = false;
    });

    await bot.start();

  } catch (err) {
    console.log('[微信机器人] 自动模式启动失败，切换为手动模式');
    console.log(`[错误] ${err.message}`);
    console.log('');
    console.log('========================================');
    console.log('  手动模式说明：');
    console.log('  - 机器人在后台运行');
    console.log('  - 通过管理后台 http://localhost:3001/admin');
    console.log('    "自动回复" → "测试" 可以模拟消息');
    console.log('  - 实际微信消息需要你手动回复');
    console.log('    但所有自动回复规则已就绪');
    console.log('========================================');
    startManualMode();
  }
}

function startManualMode() {
  running = true;
  console.log('\n[手动模式] 机器人就绪，等待管理后台指令');
}

async function stopBot() {
  running = false;
  if (bot) {
    try { await bot.stop(); } catch {}
  }
  console.log('[机器人] 已停止');
}

// 如果直接运行此脚本
if (require.main === module) {
  startBot().catch(console.error);

  process.on('SIGINT', async () => {
    await stopBot();
    process.exit(0);
  });
}

module.exports = { startBot, stopBot };
