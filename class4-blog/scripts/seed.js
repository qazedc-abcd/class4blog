/**
 * 种子数据 — 初始化管理员账号
 */
const User = require('../src/models/User');
const { runMigrations } = require('../src/config/database');

async function seed() {
  runMigrations();

  if (User.count() > 0) {
    console.log('[Seed] 管理员已存在，跳过');
    return;
  }

  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD || 'admin123';

  await User.create(username, password);
  console.log(`[Seed] 管理员 "${username}" 已创建`);
}

if (require.main === module) {
  seed().catch(err => { console.error(err); process.exit(1); });
}

module.exports = seed;
