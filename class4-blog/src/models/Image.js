const { getDb } = require('../config/database');

class Image {
  static list({ page = 1, perPage = 24, category = '' } = {}) {
    const db = getDb();
    const offset = (page - 1) * perPage;

    let where = 'WHERE 1=1';
    const params = [];
    if (category) {
      where += ' AND category = ?';
      params.push(category);
    }

    const total = db.prepare(`SELECT COUNT(*) as count FROM images ${where}`).get(...params).count;
    const images = db.prepare(`
      SELECT * FROM images ${where}
      ORDER BY sort_order ASC, created_at DESC
      LIMIT ? OFFSET ?
    `).all(...params, perPage, offset);

    return { images, total, page, perPage, totalPages: Math.ceil(total / perPage) };
  }

  static getCategories() {
    const db = getDb();
    return db.prepare(`
      SELECT category, COUNT(*) as count FROM images
      GROUP BY category ORDER BY count DESC
    `).all();
  }

  static create(data) {
    const db = getDb();
    const stmt = db.prepare(`
      INSERT INTO images (filename, original_name, title, description, width, height, file_size, mime_type, category, sort_order, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', 'localtime'))
    `);
    const result = stmt.run(
      data.filename, data.original_name, data.title || '', data.description || '',
      data.width || 0, data.height || 0, data.file_size || 0,
      data.mime_type || 'image/jpeg', data.category || 'general', data.sort_order || 0
    );
    return { id: result.lastInsertRowid, ...data };
  }

  static delete(id) {
    const db = getDb();
    const img = db.prepare('SELECT filename FROM images WHERE id = ?').get(id);
    if (img) {
      const fs = require('fs');
      const path = require('path');
      const uploadsDir = path.join(__dirname, '..', 'public', 'uploads');
      const filePath = path.join(uploadsDir, img.filename);
      const thumbPath = path.join(uploadsDir, 'thumbnails', img.filename);
      try { fs.unlinkSync(filePath); } catch (e) { /* ignore */ }
      try { fs.unlinkSync(thumbPath); } catch (e) { /* ignore */ }
    }
    return db.prepare('DELETE FROM images WHERE id = ?').run(id);
  }

  static update(id, data) {
    const db = getDb();
    const stmt = db.prepare(`
      UPDATE images SET title = ?, description = ?, category = ?, sort_order = ? WHERE id = ?
    `);
    stmt.run(data.title || '', data.description || '', data.category || 'general', data.sort_order || 0, id);
  }
}

module.exports = Image;
