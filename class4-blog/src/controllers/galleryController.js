const Image = require('../models/Image');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const config = require('../config');

class GalleryController {
  // 前台图库
  static async index(req, res) {
    const page = parseInt(req.query.page) || 1;
    const category = req.query.category || '';
    const data = Image.list({ page, perPage: 24, category });
    const categories = Image.getCategories();
    const settings = require('../models/Setting').getAll();

    res.render('pages/gallery', {
      ...data, categories, settings,
      currentCategory: category,
      title: '班级图库',
    });
  }

  // =================== Admin ===================

  static async upload(req, res) {
    if (!req.file) {
      return res.status(400).json({ error: '请选择要上传的图片' });
    }

    const file = req.file;
    const category = req.body.category || 'general';
    const title = req.body.title || req.file.originalname.replace(/\.[^.]+$/, '');

    // 获取图片尺寸
    let width = 0, height = 0;
    try {
      const metadata = await sharp(file.path).metadata();
      width = metadata.width || 0;
      height = metadata.height || 0;
    } catch { /* ignore */ }

    // 生成缩略图
    const thumbDir = path.join(config.uploadsDir, 'thumbnails');
    const thumbPath = path.join(thumbDir, file.filename);
    try {
      await sharp(file.path)
        .resize(400, 400, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 80 })
        .toFile(thumbPath);
    } catch (err) {
      console.error('[Thumbnail] 生成缩略图失败:', err.message);
    }

    const img = Image.create({
      filename: file.filename,
      original_name: file.originalname,
      title,
      description: req.body.description || '',
      width,
      height,
      file_size: file.size,
      mime_type: file.mimetype,
      category,
      sort_order: parseInt(req.body.sort_order) || 0,
    });

    res.json({ success: true, image: img });
  }

  static async delete(req, res) {
    Image.delete(parseInt(req.params.id));
    res.json({ success: true });
  }

  static async update(req, res) {
    const { title, description, category, sort_order } = req.body;
    Image.update(parseInt(req.params.id), { title, description, category, sort_order });
    res.json({ success: true });
  }

  static async list(req, res) {
    const page = parseInt(req.query.page) || 1;
    const data = Image.list({ page, perPage: 50 });
    const categories = Image.getCategories();
    res.json({ ...data, categories });
  }
}

module.exports = GalleryController;
