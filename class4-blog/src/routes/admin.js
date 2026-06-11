const { Router } = require('express');
const router = Router();
const { requireAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');
const Post = require('../models/Post');
const PostController = require('../controllers/postController');
const GalleryController = require('../controllers/galleryController');
const AdminController = require('../controllers/adminController');

// Admin 布局中间件
router.use(requireAuth, (req, res, next) => {
  if (!req.path.startsWith('/api')) {
    res.locals.layout = 'layouts/admin';
  }
  next();
});

// =================== 仪表盘 ===================
router.get('/', AdminController.dashboard);

// =================== 文章管理 ===================
router.get('/posts', PostController.adminList);
router.get('/posts/new', (req, res) => {
  const categories = Post.getCategories();
  res.render('admin/editor', { post: null, categories, title: '新建文章' });
});
router.get('/posts/edit/:id', PostController.editor);

// =================== API: 文章 ===================
router.post('/api/posts', PostController.save);
router.put('/api/posts/:id', PostController.save);
router.delete('/api/posts/:id', PostController.delete);

// =================== 图库管理 ===================
router.get('/gallery', (req, res) => res.render('admin/gallery-manage', { title: '图库管理' }));

// =================== API: 图库 ===================
router.get('/api/gallery', GalleryController.list);
router.post('/api/gallery', upload.single('image'), GalleryController.upload);
router.put('/api/gallery/:id', GalleryController.update);
router.delete('/api/gallery/:id', GalleryController.delete);

// =================== 设置 ===================
router.get('/settings', AdminController.settingsPage);
router.post('/api/settings', AdminController.saveSettings);

// =================== 修改密码 ===================
router.post('/api/change-password', require('../controllers/authController').changePassword);

module.exports = router;
