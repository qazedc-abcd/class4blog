const crypto = require('crypto');
const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);
const path = require('path');
const config = require('../config');

class WebhookController {
  /**
   * 验证 GitHub Webhook 签名
   */
  static verifySignature(payload, signature) {
    if (!config.webhookSecret) {
      console.warn('[Webhook] WEBHOOK_SECRET 未配置，跳过签名验证');
      return true;
    }
    const expected = 'sha256=' + crypto
      .createHmac('sha256', config.webhookSecret)
      .update(payload)
      .digest('hex');
    return crypto.timingSafeEqual(
      Buffer.from(expected),
      Buffer.from(signature)
    );
  }

  /**
   * 处理 GitHub push Webhook
   */
  static async handlePush(req, res) {
    const signature = req.headers['x-hub-signature-256'] || '';

    // 获取原始请求体
    const rawBody = JSON.stringify(req.body);

    if (!WebhookController.verifySignature(rawBody, signature)) {
      return res.status(401).json({ error: '签名验证失败' });
    }

    // 快速响应，避免 GitHub 超时
    res.status(200).json({ status: 'received' });

    // 异步 pull + 迁移
    const contentDir = config.contentDir;
    try {
      console.log('[Webhook] 开始 git pull...');
      await execAsync(`cd "${contentDir}" && git pull origin main`, { timeout: 30000 });
      console.log('[Webhook] git pull 完成，执行增量迁移...');

      // 增量迁移
      const migrate = require('../../scripts/migrate');
      if (typeof migrate.runIncremental === 'function') {
        await migrate.runIncremental();
      }

      console.log('[Webhook] 增量迁移完成');
    } catch (err) {
      console.error('[Webhook] 处理失败:', err.message);
    }
  }
}

module.exports = WebhookController;
