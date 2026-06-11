/**
 * 全局错误处理中间件
 */
function errorHandler(err, req, res, _next) {
  console.error('[Error]', err.message);
  console.error(err.stack);

  // Multer 文件过大
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: '文件大小超过 20MB 限制' });
  }

  // Multer 类型错误
  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({ error: '文件字段名不正确' });
  }

  // SQLite 唯一约束冲突
  if (err.message && err.message.includes('UNIQUE constraint failed')) {
    return res.status(409).json({ error: '数据已存在（slug 重复）' });
  }

  const status = err.status || 500;
  const message = err.message || '服务器内部错误';

  if (req.path.startsWith('/api/') || req.xhr) {
    return res.status(status).json({ error: message });
  }

  res.status(status).send(`
    <!DOCTYPE html>
    <html><head><meta charset="utf-8"><title>${status} - ${message}</title>
    <style>body{font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;background:#f0f2f5;color:#2c3e50;}
    .box{text-align:center;padding:40px;background:rgba(255,255,255,.7);backdrop-filter:blur(12px);border-radius:16px;box-shadow:0 8px 32px rgba(0,0,0,.08);max-width:500px;}
    h1{font-size:64px;margin:0;color:#299ED6;}p{margin:16px 0;color:#718096;}
    a{color:#299ED6;}</style></head>
    <body><div class="box"><h1>${status}</h1><p>${message}</p><a href="/">返回首页</a></div></body></html>
  `);
}

module.exports = errorHandler;
