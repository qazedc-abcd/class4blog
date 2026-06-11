const express = require('express');
const session = require('express-session');
const createSessionStore = require('./config/sessionStore');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');

const config = require('./config');
const { getDb, runMigrations } = require('./config/database');
const helpers = require('./utils/helpers');
const errorHandler = require('./middleware/errorHandler');

// 路由
const indexRoutes = require('./routes/index');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const webhookRoutes = require('./routes/webhook');

function createApp() {
  // 初始化数据库
  runMigrations();

  const app = express();

  // =================== 安全头 ===================
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'",
          'https://lib.baomitu.com', 'https://cdn.jsdelivr.net',
          'https://unpkg.com', 'https://*.twikoo.cn', 'https://twikoo.zichenccc.cn'],
        styleSrc: ["'self'", "'unsafe-inline'",
          'https://lib.baomitu.com', 'https://cdn.jsdelivr.net', 'https://unpkg.com'],
        imgSrc: ["'self'", 'data:', 'https:', 'http:'],
        fontSrc: ["'self'", 'data:'],
        connectSrc: ["'self'", 'https://twikoo.zichenccc.cn', 'https://*.leancloud.cn'],
        frameSrc: ["'self'", 'https://*.bilibili.com', 'https://music.163.com'],
      },
    },
    crossOriginEmbedderPolicy: false,
  }));

  // =================== 日志 ===================
  const logsDir = path.join(config.rootDir, 'logs');
  if (fs.existsSync(logsDir)) {
    const rfs = require('rotating-file-stream');
    const stream = rfs.createStream('access.log', {
      interval: '1d', path: logsDir, maxFiles: 30,
    });
    app.use(morgan('combined', { stream }));
  } else {
    app.use(morgan('dev'));
  }

  // =================== 请求体解析 ===================
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // =================== Session ===================
  app.use(session({
    store: createSessionStore(),
    secret: config.sessionSecret,
    resave: true,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      httpOnly: true,
      secure: false, // Nginx/EdgeOne handles HTTPS
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7天
      sameSite: 'lax',
    },
  }));

  // =================== 静态文件 ===================
  app.use(express.static(path.join(__dirname, 'public'), {
    maxAge: config.isDev() ? 0 : '7d',
  }));

  // =================== 频率限制 ===================
  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: { error: '登录尝试过于频繁，请15分钟后重试' },
  });
  app.use('/admin/api/login', loginLimiter);

  // Webhook 不限制（来自 GitHub）
  const apiLimiter = rateLimit({
    windowMs: 1 * 60 * 1000,
    max: 60,
    message: { error: '请求过于频繁' },
  });
  app.use('/api', apiLimiter);

  // =================== 模板引擎 ===================
  const ejsLayouts = require('express-ejs-layouts');
  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));
  app.set('layout', 'layouts/main');
  app.set('layout extractScripts', true);
  app.set('layout extractStyles', true);
  app.use(ejsLayouts);

  // 注入 helpers 到 res.locals
  app.use((req, res, next) => {
    res.locals.helpers = helpers;
    res.locals.currentPath = req.path;
    res.locals.query = req.query;
    next();
  });

  // =================== 路由 ===================
  app.use('/', indexRoutes);
  app.use('/admin', authRoutes);
  app.use('/admin', adminRoutes);
  app.use('/api/webhook', webhookRoutes);

  // =================== 404 ===================
  app.use((req, res) => {
    res.status(404).render('pages/404', { title: '页面不存在' });
  });

  // =================== 错误处理 ===================
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
