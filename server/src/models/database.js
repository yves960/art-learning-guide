// models/database.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../../data/art-learning.db');

let db;

function initDatabase() {
  return new Promise((resolve, reject) => {
    const fs = require('fs');
    const dataDir = path.join(__dirname, '../../data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('数据库连接失败:', err.message);
        reject(err);
      } else {
        console.log('✓ 数据库连接成功');
        createTables().then(resolve).catch(reject);
      }
    });
  });
}

function createTables() {
  return new Promise((resolve, reject) => {
    let pending = 3;
    let hasError = false;

    const done = (err) => {
      if (err) {
        hasError = true;
        console.error('建表失败:', err.message);
      }
      pending--;
      if (pending === 0) {
        if (hasError) reject(new Error('建表失败'));
        else {
          console.log('✓ 数据表创建成功');
          resolve();
        }
      }
    };

    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        openid TEXT UNIQUE NOT NULL,
        nickname TEXT,
        avatar TEXT,
        learning_level TEXT DEFAULT 'beginner',
        favorite_styles TEXT DEFAULT '[]',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, done);

    db.run(`
      CREATE TABLE IF NOT EXISTS learning_progress (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        style_id TEXT NOT NULL,
        level TEXT NOT NULL,
        current_step INTEGER DEFAULT 0,
        completed_steps TEXT DEFAULT '[]',
        started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        last_practiced_at DATETIME,
        FOREIGN KEY (user_id) REFERENCES users(id),
        UNIQUE(user_id, style_id, level)
      )
    `, done);

    db.run(`
      CREATE TABLE IF NOT EXISTS practice_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        style_id TEXT NOT NULL,
        practice_type TEXT NOT NULL,
        content TEXT,
        image_url TEXT,
        completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `, done);
  });
}

function getDatabase() {
  return db;
}

module.exports = {
  initDatabase,
  getDatabase
};
