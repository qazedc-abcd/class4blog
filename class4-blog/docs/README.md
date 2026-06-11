# 班级纪念站 — Class4 Blog

2026 届 4 班班级纪念博客系统。基于 Node.js + Express + SQLite 构建的轻量级动态博客。

## 功能

- 📝 博客文章（Markdown 编写，毛玻璃 UI）
- 🖼️ 班级图库（瀑布流展示 + 灯箱预览）
- 💬 Twikoo 评论系统
- 🔐 后台管理面板（文章/图库/设置）
- 📱 移动端优化（微信内置浏览器适配）
- 🏷️ ICP 备案 + 公安备案开关
- 🌐 GitHub 备份同步

## 技术栈

| 层 | 技术 |
|---|---|
| 后端 | Express.js 4.x |
| 模板 | EJS |
| 数据库 | SQLite (better-sqlite3) |
| 部署 | Docker |
| CDN | EdgeOne |

## 快速开始

```bash
# 安装依赖
npm install

# 初始化
cp .env.example .env
# 编辑 .env 填入真实值

# 启动开发服务器
npm run dev

# 访问
# 前台: http://localhost:3000
# 后台: http://localhost:3000/admin
```

## 部署

详见 [DEPLOYMENT.md](./DEPLOYMENT.md)

## 文档

- [部署指南](./DEPLOYMENT.md) — VPS + Docker + EdgeOne
- [交接文档](./HANDOVER.md) — 小白向运维指南
- [Twikoo 维护](./TWIKOO_GUIDE.md) — 评论系统更新
- [架构说明](./ARCHITECTURE.md) — 技术细节

## 目录结构

```
class4-blog/
├── src/           # 源代码
├── content/       # 文章 Markdown 备份
├── data/          # SQLite 数据库
├── docker/        # Docker 配置
├── docs/          # 文档
└── scripts/       # 工具脚本
```
