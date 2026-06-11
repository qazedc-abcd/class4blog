const { getDb } = require('../config/database');

class Setting {
  // 获取所有设置为对象 { key: value }
  static getAll() {
    const db = getDb();
    const rows = db.prepare('SELECT key, value FROM settings').all();
    const settings = {};
    for (const row of rows) {
      settings[row.key] = row.value;
    }
    return settings;
  }

  static get(key) {
    const db = getDb();
    const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
    return row ? row.value : null;
  }

  static set(key, value) {
    const db = getDb();
    db.prepare(`
      INSERT INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now', 'localtime'))
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now', 'localtime')
    `).run(key, String(value));
  }

  // 批量设置
  static setMany(obj) {
    for (const [key, value] of Object.entries(obj)) {
      Setting.set(key, value);
    }
  }
}

module.exports = Setting;
