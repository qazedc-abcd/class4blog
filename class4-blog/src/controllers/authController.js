const User = require('../models/User');
const config = require('../config');

class AuthController {
  static async loginPage(req, res) {
    res.render('admin/login', { title: '管理员登录', layout: false });
  }

  static async login(req, res) {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: '请输入用户名和密码' });
    }

    const user = User.findByUsername(username);
    if (!user) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    const valid = await User.verifyPassword(user, password);
    if (!valid) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    req.session.userId = user.id;
    req.session.username = user.username;

    res.json({ success: true, redirect: '/admin' });
  }

  static async logout(req, res) {
    req.session.destroy(() => {
      res.redirect('/admin/login');
    });
  }

  static async changePassword(req, res) {
    const { currentPassword, newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: '新密码至少6位' });
    }

    const user = User.findById(req.session.userId);
    if (!user) {
      return res.status(401).json({ error: '用户不存在' });
    }

    const fullUser = User.findByUsername(user.username);
    const valid = await User.verifyPassword(fullUser, currentPassword);
    if (!valid) {
      return res.status(401).json({ error: '当前密码错误' });
    }

    await User.changePassword(req.session.userId, newPassword);
    res.json({ success: true, message: '密码已修改' });
  }
}

module.exports = AuthController;
