/**
 * Session 鉴权中间件
 */
function requireAuth(req, res, next) {
  if (req.session && req.session.userId) {
    return next();
  }
  // API 请求返回 401
  if (req.path.startsWith('/api/')) {
    return res.status(401).json({ error: '请先登录' });
  }
  // 页面请求重定向到登录页
  return res.redirect('/admin/login');
}

function redirectIfAuth(req, res, next) {
  if (req.session && req.session.userId) {
    return res.redirect('/admin');
  }
  next();
}

module.exports = { requireAuth, redirectIfAuth };
