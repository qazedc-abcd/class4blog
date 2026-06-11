const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');
const config = require('./index');

let db = null;

function getDb() {
  if (db) return db;

  // 确保 data 目录存在
  if (!fs.existsSync(config.dataDir)) {
    fs.mkdirSync(config.dataDir, { recursive: true });
  }

  db = new Database(config.dbPath);

  // 开启 WAL 模式
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  return db;
}

function runMigrations() {
  const database = getDb();
  const migrationsDir = path.join(__dirname, '..', 'migrations');

  if (!fs.existsSync(migrationsDir)) return;

  const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort();

  for (const file of files) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
    database.exec(sql);
    console.log(`[DB] 迁移完成: ${file}`);
  }
}

function closeDb() {
  if (db) {
    db.close();
    db = null;
  }
}

module.exports = { getDb, runMigrations, closeDb };
