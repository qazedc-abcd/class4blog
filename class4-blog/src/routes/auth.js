const { Router } = require('express');
const router = Router();
const { redirectIfAuth } = require('../middleware/auth');
const AuthController = require('../controllers/authController');

// 登录页
router.get('/login', redirectIfAuth, AuthController.loginPage);

// 登录 API
router.post('/api/login', AuthController.login);

// 登出
router.get('/logout', AuthController.logout);

module.exports = router;
