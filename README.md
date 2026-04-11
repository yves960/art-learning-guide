# 艺术学习指南

## 项目简介
一个专门为美术艺术生打造的学习平台，提供各种艺术风格查询、学习路径规划、画材推荐等功能，帮助学生系统化学习美术。

## 功能特性
- 🎨 艺术风格百科 - 查询各种艺术风格（印象派、后印象派、立体主义等）
- 📚 学习路径规划 - 针对不同水平（初学者/进阶/高级）提供个性化学习方案
- 🖌️ 画材推荐 - 根据绘画类型推荐适合的画材和工具
- 📖 临摹指导 - 系统化的临摹练习计划
- 💡 创作建议 - 基于学习进度提供创作指导
- 🔍 智能推荐 - 根据用户兴趣推荐学习内容

## 技术栈
- 前端：移动端学习应用（微信小程序）
- 后端：Node.js + Express
- AI：Kimi API（moonshot-v1-8k）
- 数据存储：SQLite（开发）/ MySQL（生产）

## 项目结构
```
art-learning-guide/
├── miniprogram/          # 小程序前端
│   ├── pages/            # 页面
│   │   ├── index/       # 首页（推荐）
│   │   ├── styles/      # 艺术风格
│   │   ├── learn/       # 学习路径
│   │   ├── materials/   # 画材推荐
│   │   ├── practice/     # 练习/临摹
│   │   └── mine/        # 个人中心
│   ├── components/       # 组件
│   ├── utils/            # 工具函数
│   └── app.js           # 小程序入口
├── server/               # 后端服务
│   ├── src/
│   │   ├── api/          # API 路由
│   │   ├── services/     # 业务逻辑
│   │   ├── models/       # 数据模型
│   │   └── data/         # 静态数据
│   ├── Dockerfile        # Docker 配置
│   └── cloudbaserc.json  # 腾讯云配置
├── docker-compose.yml    # Docker Compose 配置
└── data/                # 数据文件
    ├── styles.json        # 艺术风格数据
    └── materials.json    # 画材数据
```

## 快速开始

### 方式一：本地开发

```bash
# 安装依赖
cd server && npm install

# 启动后端
npm run dev

# 使用微信开发者工具打开 miniprogram 目录
```

### 方式二：Docker 本地开发

```bash
# 复制环境变量文件
cp server/.env.example server/.env
# 编辑 server/.env，填入 KIMI_API_KEY 和 DB_PASSWORD

# 启动服务（SQLite + 后端）
docker-compose up -d backend

# 或者启动完整服务（MySQL + 后端）
docker-compose up -d
```

## 部署方案

### 方案一：微信云托管部署（推荐）

详细部署步骤请参考 [README-WECHAT-CLOUD.md](./README-WECHAT-CLOUD.md)

主要步骤：
1. 在腾讯云创建 MySQL 数据库
2. 构建并推送 Docker 镜像到腾讯云镜像仓库
3. 在微信云托管控制台创建服务并部署
4. 配置微信小程序的 request 合法域名

### 方案二：Railway 部署（备选）

Railway 部署配置已保留在项目中（`server/.env`、`server/railway.json`）。

如需使用 Railway 部署：
1. 在 [Railway](https://railway.app/) 创建项目
2. 连接 GitHub 仓库
3. 配置环境变量：
   - `PORT=3001`
   - `KIMI_API_KEY=你的Kimi API Key`
4. 部署后端服务

### 方案三：自建服务器

```bash
# 使用 Docker Compose 部署
docker-compose up -d backend

# 或使用 Docker 单机部署
docker run -d \
  --name art-learning-backend \
  -p 3001:3001 \
  -e PORT=3001 \
  -e KIMI_API_KEY=你的Kimi API Key \
  art-learning-backend
```

## 开发计划
- [x] 项目初始化
- [x] 艺术风格数据库设计
- [x] 后端 API 开发
- [x] 小程序页面开发
- [x] AI 智能推荐集成
- [x] 测试与部署
- [x] 微信云托管支持
