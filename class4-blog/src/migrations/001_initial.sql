-- ============================================
-- 班级纪念站 - 数据库初始化 DDL
-- ============================================

PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

-- 管理员用户
CREATE TABLE IF NOT EXISTS users (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    username    TEXT    UNIQUE NOT NULL,
    password    TEXT    NOT NULL,
    created_at  TEXT    DEFAULT (datetime('now', 'localtime')),
    updated_at  TEXT    DEFAULT (datetime('now', 'localtime'))
);

-- 博客文章
CREATE TABLE IF NOT EXISTS posts (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT    NOT NULL,
    slug        TEXT    UNIQUE NOT NULL,
    content     TEXT    NOT NULL,
    html        TEXT,
    excerpt     TEXT,
    cover       TEXT,
    author      TEXT    DEFAULT '2026届4班',
    category    TEXT    DEFAULT '未分类',
    tags        TEXT    DEFAULT '[]',
    sticky      INTEGER DEFAULT 0,
    status      TEXT    DEFAULT 'published',
    created_at  TEXT    DEFAULT (datetime('now', 'localtime')),
    updated_at  TEXT    DEFAULT (datetime('now', 'localtime'))
);

CREATE INDEX IF NOT EXISTS idx_posts_slug     ON posts(slug);
CREATE INDEX IF NOT EXISTS idx_posts_status   ON posts(status);
CREATE INDEX IF NOT EXISTS idx_posts_category ON posts(category);
CREATE INDEX IF NOT EXISTS idx_posts_sticky   ON posts(sticky);

-- 图库
CREATE TABLE IF NOT EXISTS images (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    filename      TEXT    NOT NULL,
    original_name TEXT    NOT NULL,
    title         TEXT,
    description   TEXT,
    width         INTEGER,
    height        INTEGER,
    file_size     INTEGER,
    mime_type     TEXT    DEFAULT 'image/jpeg',
    category      TEXT    DEFAULT 'general',
    sort_order    INTEGER DEFAULT 0,
    created_at    TEXT    DEFAULT (datetime('now', 'localtime'))
);

CREATE INDEX IF NOT EXISTS idx_images_category ON images(category);

-- 站点设置（键值对）
CREATE TABLE IF NOT EXISTS settings (
    key         TEXT PRIMARY KEY,
    value       TEXT,
    updated_at  TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 预置默认设置
INSERT OR IGNORE INTO settings (key, value) VALUES
    ('site_title', '班级纪念站'),
    ('site_subtitle', '2026届4班'),
    ('icp_beian', '鄂ICP备2026016149号-1'),
    ('icp_enabled', 'true'),
    ('gongan_beian', ''),
    ('gongan_enabled', 'false'),
    ('twikoo_env_id', 'https://twikoo.zichenccc.cn/.netlify/functions/twikoo'),
    ('leancloud_app_id', ''),
    ('leancloud_app_key', ''),
    ('leancloud_server_url', ''),
    ('site_start_date', '2025/03/01 19:34:56'),
    ('copyright_years', '2025-2026'),
    ('about_content', '## 关于本站\n\n这里是 2026 届 4 班的班级纪念站。\n\n记录我们的青春，保存我们的回忆。'),
    ('theme', 'auto');
