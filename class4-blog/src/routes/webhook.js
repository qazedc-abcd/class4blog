const { Router } = require('express');
const router = Router();
const WebhookController = require('../controllers/webhookController');

// GitHub Webhook 接收端点
router.post('/github', WebhookController.handlePush);

module.exports = router;
