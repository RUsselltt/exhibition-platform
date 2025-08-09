#!/bin/bash

# 展查查平台 GitHub Pages 部署脚本

echo "🚀 开始部署展查查平台到GitHub Pages..."

# 检查是否已初始化git
if [ ! -d ".git" ]; then
    echo "📦 初始化Git仓库..."
    git init
    git branch -M main
fi

# 添加所有文件
echo "📋 添加项目文件..."
git add .

# 提交更改
echo "💾 提交更改..."
git commit -m "🎉 部署展查查-专业的国际会展资讯平台

✨ 功能特色：
- 🤖 AI智能推荐系统
- 📱 移动端优化设计  
- 🔍 多维度筛选功能
- 💬 智能对话交互
- 🎯 个性化展会推荐

🛠️ 技术栈：
- HTML5 + CSS3 + ES6 JavaScript
- 响应式设计，完美适配移动端
- 现代化UI交互体验

🌐 在线访问：https://[username].github.io/exhibition-platform"

echo "✅ 本地Git仓库已准备就绪！"
echo ""
echo "🌐 接下来的步骤："
echo "1. 在GitHub上创建新仓库 'exhibition-platform'"
echo "2. 执行以下命令关联远程仓库："
echo "   git remote add origin https://github.com/[您的用户名]/exhibition-platform.git"
echo "   git push -u origin main"
echo "3. 在GitHub仓库设置中启用Pages功能"
echo "4. 几分钟后即可通过链接访问：https://[您的用户名].github.io/exhibition-platform"
echo ""
echo "🎯 需要详细的GitHub Pages设置指南吗？"
