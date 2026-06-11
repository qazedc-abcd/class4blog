const { getDb } = require('../config/database');

class Post {
  // 获取文章列表（分页 + 分类筛选）
  static list({ page = 1, perPage = 10, category = '', status = 'published' } = {}) {
    const db = getDb();
    const offset = (page - 1) * perPage;

    let where = 'WHERE status = ?';
    const params = [status];

    if (category) {
      where += ' AND category = ?';
      params.push(category);
    }

    const total = db.prepare(`SELECT COUNT(*) as count FROM posts ${where}`).get(...params).count;
    const posts = db.prepare(`
      SELECT id, title, slug, excerpt, cover, author, category, tags, sticky, status, created_at, updated_at
      FROM posts ${where}
      ORDER BY sticky DESC, created_at DESC
      LIMIT ? OFFSET ?
    `).all(...params, perPage, offset);

    const totalPages = Math.ceil(total / perPage);

    return { posts, total, page, perPage, totalPages };
  }

  // 按 slug 获取单篇文章
  static getBySlug(slug) {
    const db = getDb();
    return db.prepare('SELECT * FROM posts WHERE slug = ? AND status = ?').get(slug, 'published');
  }

  // 获取所有分类
  static getCategories() {
    const db = getDb();
    return db.prepare(`
      SELECT category, COUNT(*) as count
      FROM posts WHERE status = 'published'
      GROUP BY category ORDER BY count DESC
    `).all();
  }

  // 获取归档（按年月分组）
  static getArchive() {
    const db = getDb();
    return db.prepare(`
      SELECT id, title, slug, created_at,
             substr(created_at, 1, 4) as year,
             substr(created_at, 6, 2) as month
      FROM posts WHERE status = 'published'
      ORDER BY created_at DESC
    `).all();
  }

  // 按 ID 获取（含草稿，admin 用）
  static getById(id) {
    const db = getDb();
    return db.prepare('SELECT * FROM posts WHERE id = ?').get(id);
  }

  // 创建文章
  static create(data) {
    const db = getDb();
    const stmt = db.prepare(`
      INSERT INTO posts (title, slug, content, html, excerpt, cover, author, category, tags, sticky, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', 'localtime'), datetime('now', 'localtime'))
    `);
    const result = stmt.run(
      data.title, data.slug, data.content, data.html, data.excerpt,
      data.cover || '', data.author || '2026届4班',
      data.category || '未分类', data.tags || '[]', data.sticky || 0, data.status || 'published'
    );
    return { id: result.lastInsertRowid, ...data };
  }

  // 更新文章
  static update(id, data) {
    const db = getDb();
    const stmt = db.prepare(`
      UPDATE posts SET
        title = ?, slug = ?, content = ?, html = ?, excerpt = ?,
        cover = ?, author = ?, category = ?, tags = ?, sticky = ?,
        status = ?, updated_at = datetime('now', 'localtime')
      WHERE id = ?
    `);
    stmt.run(
      data.title, data.slug, data.content, data.html, data.excerpt,
      data.cover || '', data.author || '2026届4班',
      data.category || '未分类', data.tags || '[]', data.sticky || 0,
      data.status || 'published', id
    );
    return { id, ...data };
  }

  // 删除文章
  static delete(id) {
    const db = getDb();
    return db.prepare('DELETE FROM posts WHERE id = ?').run(id);
  }

  // Admin 列表（含草稿）
  static listAll({ page = 1, perPage = 20 } = {}) {
    const db = getDb();
    const offset = (page - 1) * perPage;
    const total = db.prepare('SELECT COUNT(*) as count FROM posts').get().count;
    const posts = db.prepare(`
      SELECT id, title, slug, excerpt, category, status, sticky, created_at, updated_at
      FROM posts ORDER BY updated_at DESC LIMIT ? OFFSET ?
    `).all(perPage, offset);
    return { posts, total, page, perPage, totalPages: Math.ceil(total / perPage) };
  }
}

module.exports = Post;
