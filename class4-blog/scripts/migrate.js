/**
 * Hexo -> SQLite 迁移脚本
 * 读取 content/posts/*.md，解析 frontmatter，导入 SQLite
 */
const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { renderMarkdown, generateExcerpt, generateSlug } = require('../src/utils/markdown');

function runMigration() {
  // 动态加载 database
  const { getDb, runMigrations } = require('../src/config/database');
  runMigrations();

  const postsDir = path.join(__dirname, '..', 'content', 'posts');

  if (!fs.existsSync(postsDir)) {
    console.log('[Migrate] content/posts/ 目录不存在，跳过迁移');
    return { migrated: 0, skipped: 0 };
  }

  const db = getDb();
  const files = fs.readdirSync(postsDir).filter(f => f.endsWith('.md'));

  let migrated = 0, skipped = 0;

  for (const file of files) {
    const filePath = path.join(postsDir, file);
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = matter(raw);

    const title = parsed.data.title || file.replace(/\.md$/, '');
    const slug = parsed.data.slug || generateSlug(title);

    // 检查是否已存在
    const existing = db.prepare('SELECT id FROM posts WHERE slug = ?').get(slug);
    if (existing) {
      skipped++;
      continue;
    }

    const categories = Array.isArray(parsed.data.categories)
      ? parsed.data.categories
      : (parsed.data.categories ? [parsed.data.categories] : []);

    const tags = Array.isArray(parsed.data.tags)
      ? parsed.data.tags
      : (parsed.data.tags ? [parsed.data.tags] : []);

    // 合并额外分类到 tags
    if (categories.length > 1) {
      for (let i = 1; i < categories.length; i++) {
        if (!tags.includes(categories[i])) tags.push(categories[i]);
      }
    }

    const primaryCategory = categories.length > 0 ? categories[0] : '未分类';
    const content = parsed.content.trim();
    const html = renderMarkdown(content);
    const excerpt = generateExcerpt(content);

    // 日期处理
    let createdAt = parsed.data.date;
    if (createdAt) {
      const d = new Date(createdAt);
      if (!isNaN(d.getTime())) {
        createdAt = d.toISOString().replace('T', ' ').substring(0, 19);
      }
    }

    db.prepare(`
      INSERT INTO posts (title, slug, content, html, excerpt, author, category, tags, sticky, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', 'localtime'))
    `).run(
      title,
      slug,
      content,
      html,
      excerpt,
      parsed.data.author || '2026届4班',
      primaryCategory,
      JSON.stringify(tags),
      parsed.data.sticky || 0,
      'published',
      createdAt || new Date().toISOString().replace('T', ' ').substring(0, 19)
    );

    console.log(`[Migrate] ✓ ${title}`);
    migrated++;
  }

  console.log(`[Migrate] 完成：导入 ${migrated} 篇，跳过 ${skipped} 篇`);
  return { migrated, skipped };
}

/**
 * 增量迁移 — Webhook 触发时调用
 * 只处理有变化的文件
 */
function runIncremental() {
  return runMigration();
}

// 直接运行
if (require.main === module) {
  runMigration();
}

module.exports = { runMigration, runIncremental };
