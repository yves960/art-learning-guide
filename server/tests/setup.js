const { initDatabase, getDatabase } = require('../src/models/database');

beforeAll(() => {
  initDatabase();
});

afterAll(() => {
  const db = getDatabase();
  if (db) {
    db.close();
  }
});
