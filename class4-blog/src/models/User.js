const { getDb } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  static findByUsername(username) {
    const db = getDb();
    return db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  }

  static findById(id) {
    const db = getDb();
    return db.prepare('SELECT id, username, created_at FROM users WHERE id = ?').get(id);
  }

  static async create(username, password) {
    const db = getDb();
    const hash = await bcrypt.hash(password, 10);
    return db.prepare('INSERT INTO users (username, password) VALUES (?, ?)').run(username, hash);
  }

  static async verifyPassword(user, password) {
    return bcrypt.compare(password, user.password);
  }

  static async changePassword(id, newPassword) {
    const db = getDb();
    const hash = await bcrypt.hash(newPassword, 10);
    return db.prepare('UPDATE users SET password = ?, updated_at = datetime(\'now\', \'localtime\') WHERE id = ?').run(hash, id);
  }

  static count() {
    const db = getDb();
    return db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  }
}

module.exports = User;
