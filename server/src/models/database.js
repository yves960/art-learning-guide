const path = require('path');
const fs = require('fs');

// 检测是否配置了 MySQL 环境变量（云托管/生产：始终走这条路径）
const hasMySQLConfig = !!(process.env.DB_HOST && process.env.DB_USER && process.env.DB_PASSWORD);

// 运行时实际生效的模式：配置了 MySQL 则默认 MySQL，连接失败时自动降级为 SQLite
// 注意：仅用于运行时查询路由，云部署不受影响（能连上就用 MySQL）
let usingMySQL = hasMySQLConfig;

let db; // sqlite3 db instance
let mysqlPool; // mysql2 pool instance

// ==================== SQLite 模式 ====================
function initSQLite() {
  const sqlite3 = require('sqlite3').verbose();
  const dbPath = path.join(__dirname, '../../data/art-learning.db');

  return new Promise((resolve, reject) => {
    const dataDir = path.join(__dirname, '../../data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('数据库连接失败:', err.message);
        reject(err);
      } else {
        console.log('✓ SQLite 数据库连接成功');
        createTables().then(resolve).catch(reject);
      }
    });
  });
}

// ==================== MySQL 模式 ====================
async function initMySQL() {
  const mysql = require('mysql2/promise');

  mysqlPool = mysql.createPool({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'art_learning',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
  });

  // 测试连接
  try {
    const conn = await mysqlPool.getConnection();
    console.log('✓ MySQL 数据库连接成功');
    conn.release();
  } catch (err) {
    console.error('MySQL 连接失败:', err.message);
    throw err;
  }

  await createMySQLTables();
  return mysqlPool;
}

// ==================== 建表 ====================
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
          console.log('✓ SQLite 数据表创建成功');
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

async function createMySQLTables() {
  const createUsersTable = `
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      openid VARCHAR(255) UNIQUE NOT NULL,
      nickname VARCHAR(255),
      avatar VARCHAR(512),
      learning_level VARCHAR(50) DEFAULT 'beginner',
      favorite_styles TEXT DEFAULT '[]',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `;

  const createProgressTable = `
    CREATE TABLE IF NOT EXISTS learning_progress (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      style_id VARCHAR(100) NOT NULL,
      level VARCHAR(50) NOT NULL,
      current_step INT DEFAULT 0,
      completed_steps TEXT DEFAULT '[]',
      started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_practiced_at DATETIME,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE KEY unique_user_style_level (user_id, style_id, level)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `;

  const createPracticeTable = `
    CREATE TABLE IF NOT EXISTS practice_records (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      style_id VARCHAR(100) NOT NULL,
      practice_type VARCHAR(50) NOT NULL,
      content TEXT,
      image_url VARCHAR(512),
      completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `;

  try {
    await mysqlPool.execute(createUsersTable);
    console.log('✓ MySQL users 表创建成功');
    await mysqlPool.execute(createProgressTable);
    console.log('✓ MySQL learning_progress 表创建成功');
    await mysqlPool.execute(createPracticeTable);
    console.log('✓ MySQL practice_records 表创建成功');
  } catch (err) {
    console.error('MySQL 建表失败:', err.message);
    throw err;
  }
}

// ==================== 统一查询接口（适配 SQLite 和 MySQL） ====================

// sqlGet: 单行查询
// SQLite: db.get(sql, params, callback)
// MySQL: pool.query(sql, params) -> [rows]
function sqlGet(sql, params) {
  return new Promise((resolve, reject) => {
    if (usingMySQL) {
      mysqlPool.query(sql, params)
        .then(([rows]) => resolve(rows[0] || null))
        .catch(reject);
    } else {
      db.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    }
  });
}

// sqlRun: 执行 INSERT/UPDATE/DELETE
// SQLite: db.run(sql, params, callback) -> { lastID, changes }
// MySQL: pool.execute(sql, params) -> [result]
function sqlRun(sql, params) {
  return new Promise((resolve, reject) => {
    if (usingMySQL) {
      mysqlPool.execute(sql, params)
        .then(([result]) => resolve({ lastID: result.insertId, changes: result.affectedRows }))
        .catch(reject);
    } else {
      db.run(sql, params, function(err) {
        if (err) reject(err);
        else resolve({ lastID: this.lastID, changes: this.changes });
      });
    }
  });
}

// sqlAll: 多行查询
// SQLite: db.all(sql, params, callback)
// MySQL: pool.query(sql, params) -> [rows]
function sqlAll(sql, params) {
  return new Promise((resolve, reject) => {
    if (usingMySQL) {
      mysqlPool.query(sql, params)
        .then(([rows]) => resolve(rows))
        .catch(reject);
    } else {
      db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    }
  });
}

// ==================== 初始化与导出 ====================

async function initDatabase() {
  if (hasMySQLConfig) {
    try {
      await initMySQL();
      console.log('✓ 当前使用数据库: MySQL（环境变量配置）');
      return mysqlPool;
    } catch (err) {
      // 本地/异常场景兜底：MySQL 连不上时自动 fallback 到 SQLite，保证服务可用
      console.warn(`⚠ MySQL 连接失败: ${err.message}`);
      console.warn('↩ 已自动 fallback 到 SQLite (./data/art-learning.db)');
      if (mysqlPool) {
        await mysqlPool.end().catch(() => {});
        mysqlPool = null;
      }
      usingMySQL = false; // 后续查询统一走 SQLite
    }
  } else {
    console.log('未配置 MySQL 环境变量（DB_HOST/DB_USER/DB_PASSWORD），直接使用 SQLite');
  }
  return initSQLite();
}

function getDatabase() {
  if (usingMySQL) {
    return mysqlPool;
  }
  return db;
}

function isMySQLMode() {
  return usingMySQL;
}

module.exports = {
  initDatabase,
  getDatabase,
  isMySQLMode,
  sqlGet,
  sqlRun,
  sqlAll
};
