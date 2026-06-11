# 班级纪念站 — 部署指南

> 从零开始在新服务器上部署本博客。

---

## 前提条件

- 一台 Linux 服务器（推荐 Ubuntu 20.04+）
- 已安装 Docker 和 Docker Compose
- 已安装 Git
- 域名已解析到服务器 IP

---

## 第一步：克隆项目

```bash
cd /opt
git clone https://github.com/qazedc-abcd/class4-blog.git
cd class4-blog
```

## 第二步：配置环境变量

```bash
cp .env.example .env
nano .env  # 或用 vim
```

必须修改的配置项：

```bash
# 生成随机密钥（用以下命令生成）
# openssl rand -hex 32
SESSION_SECRET=你的随机64位字符串

# 管理员初始密码（首次登录后立即修改）
ADMIN_PASSWORD=你的初始密码

# GitHub 同步（admin 面板保存后自动 push）
GITHUB_REPO=https://github.com/qazedc-abcd/class4-blog.git
GITHUB_TOKEN=ghp_你的GitHub个人访问令牌

# Twikoo 评论（如使用）
TWIKOO_ENV_ID=https://twikoo.zichenccc.cn/.netlify/functions/twikoo
```

> **获取 GitHub Token**: 访问 https://github.com/settings/tokens → Generate new token (classic) → 勾选 `repo` 权限 → 生成后复制 ghp_ 开头的字符串。

## 第三步：构建并启动

```bash
docker compose -f docker/docker-compose.yml up -d --build
```

查看日志确认启动成功：

```bash
docker logs class4-blog -f
```

看到 `[Server] 班级纪念站已启动: http://localhost:3000` 即成功。

## 第四步：配置 Nginx 反向代理

### 方案 A：使用 1Panel（推荐）

1. 登录 1Panel 面板
2. 网站 → 创建网站 → 反向代理
3. 域名：`class.zichenccc.cn`
4. 代理地址：`http://127.0.0.1:3000`
5. 开启 HTTPS（1Panel 自动申请 Let's Encrypt 证书）

### 方案 B：手动配置 Nginx

```bash
sudo nano /etc/nginx/sites-available/class4-blog
```

```nginx
server {
    listen 80;
    server_name class.zichenccc.cn;

    client_max_body_size 20M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/class4-blog /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 第五步：配置 EdgeOne CDN

1. 登录 [腾讯云 EdgeOne 控制台](https://console.cloud.tencent.com/edgeone)
2. 添加站点：`class.zichenccc.cn`
3. DNS 设置：修改域名 NS 记录指向 EdgeOne
4. 源站配置：源站地址 = 服务器公网 IP，端口 443
5. 缓存规则：

| 路径 | 缓存时间 |
|---|---|
| `/css/*` `/js/*` `/fonts/*` | 7 天 |
| `/uploads/*` | 7 天 |
| `/` | 1 小时 |
| `/post/*` | 1 天 |
| `/admin/*` `/api/*` | 不缓存 |

6. 开启 HTTPS 强制跳转

## 第六步：配置 GitHub Webhook（可选）

1. 进入 GitHub 仓库 Settings → Webhooks → Add webhook
2. Payload URL: `https://class.zichenccc.cn/api/webhook/github`
3. Content type: `application/json`
4. Secret: 与 `.env` 中 `WEBHOOK_SECRET` 相同
5. 选择 "Just the push event"
6. 点击 Add webhook

配置后，每次 push 到 GitHub 仓库，服务器会自动拉取更新。

## 验证

访问以下 URL 确认部署成功：

- 首页：`https://class.zichenccc.cn/`
- 后台：`https://class.zichenccc.cn/admin`
- 健康检查：`https://class.zichenccc.cn/health`

---

## 更新部署

```bash
cd /opt/class4-blog
git pull origin main
docker compose -f docker/docker-compose.yml up -d --build
```
