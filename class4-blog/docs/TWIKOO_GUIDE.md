# Twikoo 评论系统维护指南

> Twikoo 是一个开源、轻量的评论系统，本站用它来实现文章评论功能。

---

## 当前配置

- **Twikoo 环境 ID**: `https://twikoo.zichenccc.cn/.netlify/functions/twikoo`
- **部署方式**: Netlify Functions（免费）
- **前端版本**: 1.6.8（CDN: `lib.baomitu.com`）
- **数据存储**: Netlify 自动管理

---

## 日常维护

### 查看评论数据

1. 访问 Twikoo 管理面板：`https://twikoo.zichenccc.cn/`
2. 输入管理密码登录
3. 可以查看、删除、回复评论

### 修改管理密码

1. 登录 Netlify：https://app.netlify.com
2. 进入 `twikoo` 站点
3. Site settings → Environment variables
4. 修改 `TWIKOO_ADMIN_PASS` 变量
5. 重新部署

---

## 更新 Twikoo 版本

### 更新前端 CDN 版本

1. 查看最新版本：https://www.npmjs.com/package/twikoo
2. 编辑文件：`src/views/partials/comments.ejs`
3. 修改 script src 中的版本号：

```html
<!-- 旧版本 -->
<script src="https://lib.baomitu.com/twikoo/1.6.8/twikoo.all.min.js"></script>
<!-- 新版本（示例） -->
<script src="https://lib.baomitu.com/twikoo/1.6.40/twikoo.all.min.js"></script>
```

4. 提交代码并重新部署

### 更新 Netlify 后端

1. 登录 Netlify → 进入 twikoo 站点
2. Deploys → Trigger deploy → Deploy site
3. 等待部署完成

---

## 数据备份

### 导出评论数据

1. 访问管理面板：`https://twikoo.zichenccc.cn/`
2. 登录后点击「导出」
3. 保存 JSON 文件到本地

建议每季度导出一次。

### 导入评论数据

1. 管理面板 → 导入
2. 选择之前导出的 JSON 文件
3. 确认导入

---

## 故障排查

### 评论不显示

1. 检查控制台是否有 JavaScript 错误
2. 检查 Twikoo 服务是否在线：
   ```bash
   curl https://twikoo.zichenccc.cn/.netlify/functions/twikoo
   ```
   应返回 `{"code":100}`
3. 检查浏览器 Network 面板，确认 twikoo JS 是否加载成功

### 评论发不出去

1. 检查 Netlify 免费额度是否用完
2. 登录 Netlify 查看 Function 日志
3. 检查是否有反垃圾规则误拦截

### Netlify 服务迁移

如果 Netlify 不再可用，Twikoo 还支持：
- Vercel 部署
- 腾讯云 CloudBase
- Docker 自部署

详见官方文档：https://twikoo.js.org/backend.html

---

## 检查当前版本

访问以下 URL 查看 JSON：
```
https://lib.baomitu.com/twikoo/latest/twikoo.all.min.js
```

---

**最后更新**: 2026-06-11
