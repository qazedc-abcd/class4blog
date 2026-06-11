const path = require('path');

// 确保在项目根目录加载 .env
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const config = {
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  sessionSecret: process.env.SESSION_SECRET || 'replace-this-in-production',
  adminUsername: process.env.ADMIN_USERNAME || 'admin',
  adminPassword: process.env.ADMIN_PASSWORD || 'admin123',
  webhookSecret: process.env.WEBHOOK_SECRET || '',
  githubRepo: process.env.GITHUB_REPO || '',
  githubToken: process.env.GITHUB_TOKEN || '',

  // 目录路径
  rootDir: path.join(__dirname, '..', '..'),
  dataDir: path.join(__dirname, '..', '..', 'data'),
  contentDir: path.join(__dirname, '..', '..', 'content'),
  uploadsDir: path.join(__dirname, '..', 'public', 'uploads'),

  // 数据库路径
  get dbPath() {
    return path.join(this.dataDir, 'blog.db');
  },

  // LeanCloud
  leancloud: {
    appId: process.env.LEANCLOUD_APP_ID || '',
    appKey: process.env.LEANCLOUD_APP_KEY || '',
    serverUrl: process.env.LEANCLOUD_SERVER_URL || '',
  },

  // Twikoo
  twikooEnvId: process.env.TWIKOO_ENV_ID || '',

  isDev() {
    return this.nodeEnv === 'development';
  },
};

module.exports = config;
