# 微信云托管部署指南

本文档介绍如何将艺术学习指南后端部署到微信云托管。

## 前置要求

1. 微信开发者工具（最新版）
2. 腾讯云账号（需开通微信云托管服务）
3. Docker 镜像（用于云托管部署）

## 部署步骤

### 1. 腾讯云控制台配置

#### 1.1 开通微信云托管服务

1. 登录 [腾讯云控制台](https://console.cloud.tencent.com/)
2. 搜索「微信云托管」或访问云开发控制台
3. 开通微信云托管服务

#### 1.2 创建 MySQL 数据库

1. 在微信云托管控制台，点击「数据库」
2. 选择「MySQL」类型
3. 配置数据库：
   - 地域：南京（ap-nanjing）或其他可用地域
   - 规格：按需选择（开发环境可用最小规格）
   - 字符集：utf8mb4

4. 创建数据库后，记录以下信息：
   - 主机地址（DB_HOST）
   - 端口（默认 3306）
   - 数据库名（DB_NAME）
   - 用户名（DB_USER）
   - 密码（DB_PASSWORD）

#### 1.3 创建容器环境

1. 在微信云托管控制台，点击「环境」
2. 点击「创建环境」
3. 选择地域：南京（ap-nanjing）
4. 配置环境名称

### 2. 部署后端服务

#### 2.1 构建 Docker 镜像

在项目根目录执行：

```bash
cd ~/projects/self/art-learning-guide

# 构建 Docker 镜像
docker build -t art-learning-backend ./server

# 标记镜像（替换为你的镜像仓库）
docker tag art-learning-backend registry.ap-nanjing.tencentcs.com/你的命名空间/art-learning-backend:latest
```

#### 2.2 推送镜像到镜像仓库

```bash
# 登录腾讯云镜像仓库
docker login registry.ap-nanjing.tencentcs.com --username=your_username

# 推送镜像
docker push registry.ap-nanjing.tencentcs.com/你的命名空间/art-learning-backend:latest
```

#### 2.3 在云托管控制台部署

1. 进入你的环境
2. 点击「服务」→「新建服务」
3. 配置服务：
   - 服务名称：art-learning-backend
   - 地域：南京
   - 资源配置：1核1G（开发环境）
4. 点击「创建服务」

#### 2.4 创建版本并部署

1. 进入刚创建的服务
2. 点击「版本」→「新建版本」
3. 选择刚才推送的镜像
4. 配置容器：
   - 端口：3001
   - 环境变量：
     ```
     PORT=3001
     KIMI_API_KEY=你的Kimi API Key
     DB_HOST=你的MySQL主机地址
     DB_PORT=3306
     DB_NAME=art_learning
     DB_USER=root
     DB_PASSWORD=你的数据库密码
     ```
5. 勾选「依赖 MySQL」
6. 点击「部署」

#### 2.5 获取访问地址

部署成功后，在服务详情页可以看到分配的域名：
- 内网访问地址：`art-learning-backend:3001`
- 公网访问地址：`https://xxxxxx.gz.tencentcs.com`

### 3. 配置微信小程序

#### 3.1 更新后端地址

编辑 `miniprogram/app.js`，将 `serverUrl` 替换为云托管分配的公网地址：

```javascript
serverUrl: 'https://你的公网域名/api'
```

#### 3.2 配置 request 合法域名

1. 登录 [微信公众平台](https://mp.weixin.qq.com/)
2. 进入「开发」→「开发管理」→「开发设置」
3. 在「服务器域名」中添加：
   - request 合法域名：你的云托管公网域名（不带路径）
   - 格式：`https://xxxxxx.gz.tencentcs.com`

#### 3.3 配置环境变量（如需）

如果使用云托管环境变量，可在 `cloudbaserc.json` 中配置：

```json
{
  "envId": "你的环境ID",
  "region": "ap-nanjing",
  "framework": "container",
  "containerOptions": {
    "cpu": 1,
    "mem": 1,
    "containerPort": 3001
  },
  "requires": ["mysql"]
}
```

### 4. 验证部署

#### 4.1 健康检查

访问 `https://你的域名/health`，应该返回：

```json
{
  "status": "ok",
  "mode": "mysql",
  "timestamp": "2024-xx-xxTxx:xx:xx.xxxxZ"
}
```

#### 4.2 测试 API

```bash
# 测试获取艺术风格列表
curl https://你的域名/api/styles
```

### 5. 本地开发（使用 Docker Compose）

如需本地开发，使用 docker-compose：

```bash
# 复制环境变量文件
cp server/.env.example server/.env

# 编辑 server/.env，填入 KIMI_API_KEY 和 DB_PASSWORD

# 启动服务
docker-compose up -d

# 查看日志
docker-compose logs -f backend
```

## 常见问题

### Q: 数据库连接失败

1. 检查 MySQL 是否已创建 `art_learning` 数据库
2. 确认 DB_HOST、DB_USER、DB_PASSWORD 配置正确
3. 检查云托管安全组是否允许数据库访问

### Q: 小程序请求失败

1. 确认已配置 request 合法域名
2. 检查开发者工具是否开启「不校验合法域名」选项（开发阶段）

### Q: 镜像推送失败

1. 确认已登录腾讯云镜像仓库
2. 检查镜像仓库命名空间是否正确

## 迁移说明

如果之前使用 Railway 部署，数据库中的数据需要手动迁移：

1. 导出 Railway SQLite 数据库
2. 转换为 MySQL 格式
3. 导入到微信云托管 MySQL

（具体迁移步骤请参考腾讯云数据库文档）
