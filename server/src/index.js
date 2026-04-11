// src/index.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const apiRoutes = require('./api');
const { initDatabase } = require('./models/database');
const stylesData = require('./data/styles.json');

// 创建 Express 应用
const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 将艺术风格数据挂载到全局，供路由使用
app.locals.stylesData = stylesData;

// API 路由
app.use('/api', apiRoutes);

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 错误处理
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error'
    }
  });
});

// 初始化数据库并启动服务器
async function start() {
  try {
    await initDatabase();
  } catch (err) {
    console.error('数据库初始化失败:', err.message);
  }

  if (require.main === module) {
    app.listen(PORT, () => {
      console.log(`
  🎨 艺术学习指南服务启动成功！
  📍 服务地址: http://localhost:${PORT}
  📚 已加载 ${stylesData.styles.length} 种艺术风格
      `);
    });
  }
}

start();

// 导出 app 用于测试
module.exports = app;
