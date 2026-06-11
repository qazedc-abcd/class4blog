const createApp = require('./app');
const config = require('./config');
const { closeDb } = require('./config/database');
const User = require('./models/User');

async function start() {
  const app = createApp();

  // 自动迁移文章（如果数据库为空）
  const Post = require('./models/Post');
  const postCount = Post.listAll({ perPage: 1 }).total;
  if (postCount === 0) {
    console.log('[Seed] 数据库为空，执行文章迁移...');
    require('../scripts/migrate').runMigration();
  }

  // 种子管理员（仅在没有任何用户时）
  if (User.count() === 0) {
    await User.create(config.adminUsername, config.adminPassword);
    console.log(`[Seed] 管理员 "${config.adminUsername}" 已创建`);
  }

  const server = app.listen(config.port, () => {
    console.log(`[Server] 班级纪念站已启动: http://localhost:${config.port}`);
    console.log(`[Server] 环境: ${config.nodeEnv}`);
  });

  // 优雅关闭
  function shutdown(signal) {
    console.log(`\n[Server] 收到 ${signal}，正在关闭...`);
    server.close(() => {
      closeDb();
      console.log('[Server] 已关闭');
      process.exit(0);
    });
    // 强制超时
    setTimeout(() => { process.exit(1); }, 10000);
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start().catch(err => {
  console.error('[Server] 启动失败:', err);
  process.exit(1);
});
