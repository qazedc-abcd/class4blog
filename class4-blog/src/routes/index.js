const { Router } = require('express');
const router = Router();
const PostController = require('../controllers/postController');
const GalleryController = require('../controllers/galleryController');

// 首页
router.get('/', PostController.home);

// 文章详情
router.get('/post/:slug', PostController.view);

// 归档
router.get('/archive', PostController.archive);

// 分类
router.get('/categories', PostController.categories);

// 关于
router.get('/about', PostController.about);

// 图库
router.get('/gallery', GalleryController.index);

// 协议页面
router.get('/agreement', (req, res) => {
  res.render('pages/agreement', { title: '用户协议' });
});
router.get('/disclaimer', (req, res) => {
  res.render('pages/disclaimer', { title: '免责声明' });
});

// 健康检查
router.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

module.exports = router;
