/**
 * Express-session store wrapper
 * 开发/单进程环境使用 MemoryStore（零依赖）
 * 生产环境如需持久化，可切换为 connect-sqlite3
 */
const session = require('express-session');

// 对于单容器部署，MemoryStore 完全够用
// session 过期由 cookie.maxAge 控制
// 重启容器时所有用户需重新登录（可接受）

function createSessionStore() {
  // 使用 express-session 内置 MemoryStore
  return new session.MemoryStore();
}

module.exports = createSessionStore;
