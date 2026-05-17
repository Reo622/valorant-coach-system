/**
 * WeChatFerry 客户端 (Node.js → WebSocket → Python → 微信)
 *
 * 连接 Python 桥接服务，通过 WebSocket 收发微信消息
 */
const WebSocket = require('ws');
const path = require('path');
const { handleIncomingMessage, getFriendWelcome } = require('./messageHandler');
const db = require('../db');

let ws = null;
let connected = false;
let reconnectTimer = null;

function connect() {
  if (ws) {
    try { ws.close(); } catch {}
  }

  console.log('[微信客户端] 连接桥接服务 ws://localhost:8765...');

  ws = new WebSocket('ws://localhost:8765');

  ws.on('open', () => {
    connected = true;
    console.log('[微信客户端] ✅ 已连接到微信桥接');
  });

  ws.on('message', async (raw) => {
    try {
      const msg = JSON.parse(raw.toString());

      if (msg.type === 'status') {
        if (msg.logged_in) {
          console.log(`[微信客户端] 微信在线: ${msg.wxid}`);
        } else {
          console.log('[微信客户端] 微信未登录');
        }
        return;
      }

      if (msg.type === 'message' && msg.data) {
        const data = msg.data;

        // 忽略自己发的消息
        if (data.self) return;

        // 群消息暂不处理
        if (data.is_group) return;

        const sender = data.sender;
        const content = data.content;

        console.log(`[微信] ${sender}: ${content}`);

        // 用我们的 bot 逻辑处理
        const result = handleIncomingMessage({ text: content, from: sender });

        if (result.action === 'auto_reply') {
          // 发送文字
          if (result.reply) {
            sendText(result.reply, sender);
            console.log(`[自动回复] 文字 → ${sender}`);
          }
          // 发送图片
          if (result.images && result.images.length > 0) {
            for (const img of result.images) {
              const imgUrl = typeof img === 'string' ? img : img.url;
              const imgPath = imgUrl.startsWith('/uploads')
                ? path.join(__dirname, '..', imgUrl)
                : imgUrl;
              sendImage(imgPath, sender);
              console.log(`[自动回复] 图片 → ${sender}`);
            }
          }
        } else {
          console.log(`[未匹配] 等待人工回复: ${sender}`);
        }
      }
    } catch (e) {
      // 忽略解析错误
    }
  });

  ws.on('close', () => {
    connected = false;
    console.log('[微信客户端] 连接断开，5秒后重连...');
    scheduleReconnect();
  });

  ws.on('error', (err) => {
    console.log(`[微信客户端] 连接错误: ${err.message}`);
  });
}

function scheduleReconnect() {
  if (reconnectTimer) clearTimeout(reconnectTimer);
  reconnectTimer = setTimeout(connect, 5000);
}

function send(data) {
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    console.log('[微信客户端] 未连接，无法发送');
    return false;
  }
  ws.send(JSON.stringify(data));
  return true;
}

function sendText(text, to) {
  return send({ action: 'send_text', text, to });
}

function sendImage(imagePath, to) {
  return send({ action: 'send_image', path: imagePath, to });
}

function stop() {
  connected = false;
  if (reconnectTimer) clearTimeout(reconnectTimer);
  if (ws) {
    try { ws.close(); } catch {}
    ws = null;
  }
  console.log('[微信客户端] 已停止');
}

module.exports = { connect, sendText, sendImage, stop };
