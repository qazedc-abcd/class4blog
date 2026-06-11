# 班级纪念站 — 技术架构

## 系统架构图

```
┌────────────────────────────────────────────┐
│              用户 (微信/浏览器)              │
└──────────────────┬─────────────────────────┘
                   │ HTTPS
                   ▼
┌────────────────────────────────────────────┐
│          EdgeOne CDN (缓存 + 安全)          │
│        class.zichenccc.cn                  │
└──────────────────┬─────────────────────────┘
                   │ (cache miss)
                   ▼
┌────────────────────────────────────────────┐
│           VPS (2H2G)                       │
│  ┌──────────────────────────────────────┐ │
│  │    1Panel Nginx (反向代理 + SSL)     │ │
│  └─────────────┬────────────────────────┘ │
│                │ :3000                     │
│  ┌─────────────▼────────────────────────┐ │
│  │   Docker Container (Node.js)         │ │
│  │   ┌──────────────────────────┐      │ │
│  │   │   Express.js App          │      │ │
│  │   │   ┌──────────────────┐   │      │ │
│  │   │   │  Public Routes   │   │      │ │
│  │   │   │  / /post /archive│   │      │ │
│  │   │   │  /gallery /about │   │      │ │
│  │   │   └──────────────────┘   │      │ │
│  │   │   ┌──────────────────┐   │      │ │
│  │   │   │  Admin Routes    │   │      │ │
│  │   │   │  /admin/*        │   │      │ │
│  │   │   └──────────────────┘   │      │ │
│  │   │   ┌──────────────────┐   │      │ │
│  │   │   │  Webhook Route   │   │      │ │
│  │   │   │  /api/webhook/*  │   │      │ │
│  │   │   └──────────────────┘   │      │ │
│  │   │         ↓                 │      │ │
│  │   │   ┌──────────────┐       │      │ │
│  │   │   │   SQLite DB  │       │      │ │
│  │   │   │   (data/)    │       │      │ │
│  │   │   └──────────────┘       │      │ │
│  │   └──────────────────────────┘      │ │
│  └──────────────────────────────────────┘ │
└────────────────────────────────────────────┘
```

## 数据流

### 访客浏览
```
Browser → EdgeOne (cache hit/miss) → Nginx → Express → EJS 渲染 → HTML
```

### 后台操作
```
Admin Browser → Nginx → Express → SQLite (写入)
                                 → content/ (写 .md 文件)
                                 → simple-git push → GitHub
```

### GitHub 同步
```
GitHub push → Webhook → VPS 验证签名 → git pull → 增量迁移 → SQLite (更新)
```

## 数据库设计

- **users** — 管理员（id, username, password[bcrypt]）
- **posts** — 文章（含 html 预渲染缓存）
- **images** — 图库（含缩略图路径）
- **settings** — 键值对配置（灵活扩展）
- **sessions** — 会话（MemoryStore，重启失效）

## 部署架构

- **Docker 镜像**: 基于 node:20-alpine，多阶段构建
- **资源限制**: Node.js `--max-old-space-size=256`（约 200MB 内存）
- **数据持久化**: 3 个 Docker Volume
  - `blog_data` → SQLite 数据库
  - `blog_content` → Markdown 备份
  - `blog_uploads` → 上传图片

## 安全设计

- 密钥（SESSION_SECRET、WEBHOOK_SECRET）通过环境变量注入，不入 Git
- Admin 密码使用 bcrypt 哈希存储
- Helmet 安全头 + CSP 策略
- Admin 登录频率限制（15分钟/10次）
- Webhook 请求验证 HMAC-SHA256 签名
- EdgeOne CDN 提供 DDoS 防护
