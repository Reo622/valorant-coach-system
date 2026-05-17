/**
 * 连接微信客户端
 * 启动后自动连接到 Python wcferry 桥接
 */
const { connect } = require('./wcferry_client');

console.log('========================================');
console.log('  🤖 微信自动回复客户端');
console.log('========================================');
console.log('');
console.log('等待 Python 桥接服务启动...');
console.log('');

// 启动连接（会自动重连）
connect();

// 保持进程运行
process.stdin.resume();

process.on('SIGINT', () => {
  console.log('\n已退出');
  process.exit(0);
});
