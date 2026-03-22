#!/bin/bash

# 艺术学习指南项目启动脚本

echo "🎨 启动艺术学习指南服务..."

# 检查是否在 server 目录
if [ ! -f "package.json" ]; then
    echo "❌ 错误：请在 server 目录下运行此脚本"
    exit 1
fi

# 检查 node_modules
if [ ! -d "node_modules" ]; then
    echo "📦 安装依赖..."
    npm install
fi

# 创建 data 目录
mkdir -p data

# 启动服务
echo "✓ 启动服务中..."
npm run dev
