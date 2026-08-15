/**
 * 数据库 fallback 测试：
 * 1. 配置了 MySQL 但连不上 → 自动降级 SQLite，查询接口仍可用
 * 2. 未配置 MySQL 环境变量 → 直接使用 SQLite
 * 云部署（MySQL 可连）路径由 initMySQL 的连接测试保证，此处不依赖真实 MySQL。
 */

describe('数据库 graceful fallback', () => {
  const ORIG_ENV = { ...process.env };

  afterEach(() => {
    process.env.DB_HOST = ORIG_ENV.DB_HOST;
    process.env.DB_USER = ORIG_ENV.DB_USER;
    process.env.DB_PASSWORD = ORIG_ENV.DB_PASSWORD;
    process.env.DB_PORT = ORIG_ENV.DB_PORT;
    jest.resetModules();
  });

  test('MySQL 连不上时自动 fallback 到 SQLite 且查询可用', async () => {
    jest.resetModules();
    // 指向必然拒绝连接的本地端口，模拟本机未启动 MySQL
    process.env.DB_HOST = '127.0.0.1';
    process.env.DB_PORT = '1';
    process.env.DB_USER = 'root';
    process.env.DB_PASSWORD = 'no_such_password';

    const database = require('../src/models/database');
    await database.initDatabase(); // 失败会 reject，降级成功则 resolve

    expect(database.isMySQLMode()).toBe(false);

    // 降级后统一查询接口应走 SQLite 并正常返回
    const row = await database.sqlGet('SELECT COUNT(*) AS n FROM users');
    expect(row).toHaveProperty('n');
  });

  test('未配置 MySQL 环境变量时直接使用 SQLite', async () => {
    jest.resetModules();
    delete process.env.DB_HOST;
    delete process.env.DB_USER;
    delete process.env.DB_PASSWORD;

    const database = require('../src/models/database');
    await database.initDatabase();
    expect(database.isMySQLMode()).toBe(false);
  });
});
