# 班级纪念站 — 交接文档

> 本文档写给未来的网站维护者。**不需要编程知识**，跟着步骤操作即可。

---

## 一、网站是什么

这是一个班级纪念博客，运行在一台云服务器上。网站地址：`class.zichenccc.cn`。

### 核心组成

| 组件 | 说明 | 在哪 |
|---|---|---|
| 博客网站 | 前台页面，访客看到的 | VPS Docker 容器 |
| 后台管理 | 写文章、上传照片 | `class.zichenccc.cn/admin` |
| GitHub 仓库 | 代码和文章备份 | `github.com/qazedc-abcd/class4-blog` |
| EdgeOne CDN | 加速 + 防护 | 腾讯云 EdgeOne 控制台 |
| Twikoo 评论 | 文章评论区 | Netlify (`twikoo.zichenccc.cn`) |

---

## 二、日常操作

### 写文章

1. 打开浏览器，访问 `https://class.zichenccc.cn/admin`
2. 输入管理员账号密码登录
3. 点击左侧「文章管理」→「新建文章」
4. 填写标题、选择分类、用 Markdown 编写正文
5. 点击「保存文章」
6. 前台自动更新（可能需要 1-2 分钟 CDN 缓存刷新）

### 上传照片到图库

1. 登录后台 → 点击「图库管理」
2. 选择照片分类（毕业照/运动会/日常/其他）
3. 拖拽图片到上传区域，或点击选择文件
4. 上传完成，前台图库自动更新

### 修改网站设置

1. 登录后台 → 点击「站点设置」
2. 可修改：
   - 网站标题、副标题
   - ICP 备案号（开关控制是否显示）
   - 公安备案号（开关控制是否显示）
   - Twikoo 评论地址
3. 修改后点击「保存设置」，立即生效

### 关闭/开启备案信息

- ICP 备案：后台设置页 → 「ICP 备案开关」拨到关 → 前台 footer 不再显示备案号
- 公安备案：同样操作

---

## 三、服务器维护

### 服务器信息

- **配置**: 2核 CPU / 2GB 内存
- **系统**: Linux (Ubuntu/CentOS)
- **面板**: 1Panel
- **已装软件**: Docker, Python, astrbot

### 重启网站

```bash
# SSH 登录服务器后执行：
cd /opt/class4-blog
docker compose down
docker compose up -d
```

### 查看运行状态

```bash
docker ps | grep class4-blog
docker logs class4-blog --tail 50
```

### 更新网站代码

方式一：后台操作后自动推送到 GitHub
方式二：手动拉取更新

```bash
cd /opt/class4-blog
git pull origin main
docker compose down
docker compose up -d --build
```

---

## 四、数据备份

### 自动备份

GitHub 仓库 `qazedc-abcd/class4-blog` 自动保存：
- 所有文章（Markdown 格式）
- 所有源代码

### 手动备份（重要！）

需要额外备份的数据（这些**不在** GitHub 上）：

1. **SQLite 数据库**（含管理员密码和设置）
   ```bash
   # 在服务器上执行
   cp /opt/class4-blog/data/blog.db ~/backup/blog-$(date +%Y%m%d).db
   ```

2. **上传的图片**
   ```bash
   tar -czf ~/backup/uploads-$(date +%Y%m%d).tar.gz -C /opt/class4-blog/src/public/uploads .
   ```

建议每月备份一次，保存到本地电脑。

---

## 五、常见问题

### 网站打不开

1. 检查服务器是否在线：`docker ps`
2. 检查容器日志：`docker logs class4-blog --tail 100`
3. 检查 1Panel 面板是否正常
4. 检查 EdgeOne CDN 是否正常

### 后台登录不了

1. 确认账号密码正确
2. 清除浏览器缓存和 Cookie
3. 如果忘记密码，需要重置：

```bash
# SSH 登录服务器
docker exec -it class4-blog node -e "
const User = require('./src/models/User');
const { runMigrations } = require('./src/config/database');
runMigrations();
// 删除旧用户后重启容器即可自动生成新管理员
"
# 然后重启容器
docker compose restart
```

### 评论不显示

1. 检查 Twikoo 是否在线：访问 `https://twikoo.zichenccc.cn/.netlify/functions/twikoo`
2. 如果 Netlify 服务过期，详见 [TWIKOO_GUIDE.md](./TWIKOO_GUIDE.md)

### 图片上传失败

1. 检查服务器磁盘空间：`df -h`
2. 检查 `src/public/uploads/` 目录是否有写入权限

---

## 六、紧急联系方式

| 事项 | 地址 |
|---|---|
| GitHub 仓库 | https://github.com/qazedc-abcd/class4-blog |
| EdgeOne 控制台 | https://console.cloud.tencent.com/edgeone |
| Twikoo (Netlify) | https://app.netlify.com |
| 原站长邮箱 | 474985908@qq.com |

---

## 七、费用说明

| 项目 | 费用 | 周期 |
|---|---|---|
| 云服务器 (2H2G) | ~50-100 元 | 月 |
| 域名 (zichenccc.cn) | ~30-60 元 | 年 |
| EdgeOne CDN | 免费额度或按量 | — |
| Twikoo (Netlify) | 免费 | — |

---

**最后更新**: 2026-06-11
