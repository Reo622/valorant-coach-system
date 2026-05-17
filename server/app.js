const express = require('express');
const cors = require('cors');
const path = require('path');
const config = require('./config');

const app = express();

app.use(cors());
app.use(express.json());

// 上传文件静态访问
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 公开API
app.use('/api/leads', require('./routes/leads'));
app.use('/api/content', require('./routes/content'));

// 管理后台API
app.use('/api/admin', require('./routes/admin').router);
app.use('/api/deals', require('./routes/deals'));
app.use('/api/materials', require('./routes/materials'));
app.use('/api/auto-reply', require('./routes/autoReply'));
app.use('/api/templates', require('./routes/templates'));
app.use('/api/bot', require('./routes/bot'));

// 生产环境：托管前端静态文件
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '..', 'client', 'dist')));
  app.get(/^\/(?!api).*/, (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'client', 'dist', 'index.html'));
  });
}

app.listen(config.PORT, () => {
  console.log(`服务已启动: http://localhost:${config.PORT}`);
  console.log(`管理后台: http://localhost:${config.PORT}/admin`);
});
