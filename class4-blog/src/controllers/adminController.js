const Setting = require('../models/Setting');
const Post = require('../models/Post');
const Image = require('../models/Image');

class AdminController {
  // 仪表盘
  static async dashboard(req, res) {
    const postCount = Post.listAll({ perPage: 1 }).total;
    const imageCount = Image.list({ perPage: 1 }).total;
    const settings = Setting.getAll();
    res.render('admin/dashboard', {
      title: '仪表盘',
      stats: { postCount, imageCount },
      settings,
    });
  }

  // 设置页
  static async settingsPage(req, res) {
    const settings = Setting.getAll();
    const categories = Image.getCategories();
    res.render('admin/settings', { title: '站点设置', settings, categories });
  }

  // 保存设置
  static async saveSettings(req, res) {
    const allowed = [
      'site_title', 'site_subtitle',
      'icp_beian', 'icp_enabled', 'gongan_beian', 'gongan_enabled',
      'twikoo_env_id', 'about_content',
      'copyright_years', 'theme',
    ];

    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        Setting.set(key, req.body[key]);
      }
    }

    res.json({ success: true, message: '设置已保存' });
  }
}

module.exports = AdminController;
