const { getDatabase } = require('../../src/models/database');

function resetDatabase() {
  const db = getDatabase();
  
  db.run('DELETE FROM practice_records');
  db.run('DELETE FROM learning_progress');
  db.run('DELETE FROM users');
  
  db.run("DELETE FROM sqlite_sequence WHERE name='practice_records'");
  db.run("DELETE FROM sqlite_sequence WHERE name='learning_progress'");
  db.run("DELETE FROM sqlite_sequence WHERE name='users'");
}

function createTestUser(callback) {
  const db = getDatabase();
  db.run(
    'INSERT INTO users (openid, nickname) VALUES (?, ?)',
    ['test_openid_' + Date.now(), 'Test User'],
    function(err) {
      if (err) return callback(err);
      callback(null, { id: this.lastID, openid: 'test_openid_' + Date.now() });
    }
  );
}

module.exports = { resetDatabase, createTestUser };
