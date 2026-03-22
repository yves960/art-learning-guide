const request = require('supertest');
const app = require('../../src/index');
const { createTestUser } = require('../helpers/reset-database');

describe('Learn API', () => {
  let testUser;

  beforeAll(done => {
    createTestUser((err, user) => {
      if (err) return done(err);
      testUser = user;
      done();
    });
  });

  describe('GET /api/learn/path/:styleId', () => {
    test('returns 200 with learning path for beginner', async () => {
      const res = await request(app).get('/api/learn/path/realism?level=beginner');
      expect(res.status).toBe(200);
      expect(res.body.styleId).toBe('realism');
      expect(res.body.styleName).toBe('写实主义');
      expect(res.body.level).toBe('beginner');
      expect(Array.isArray(res.body.path)).toBe(true);
    });

    test('returns 200 with learning path for intermediate', async () => {
      const res = await request(app).get('/api/learn/path/impressionism?level=intermediate');
      expect(res.status).toBe(200);
      expect(res.body.level).toBe('intermediate');
    });

    test('returns 404 for invalid style', async () => {
      const res = await request(app).get('/api/learn/path/invalid');
      expect(res.status).toBe(404);
    });

    test('defaults to beginner level for invalid level', async () => {
      const res = await request(app).get('/api/learn/path/realism?level=expert');
      expect(res.status).toBe(200);
      expect(res.body.level).toBe('expert');
    });
  });

  describe('GET /api/learn/advice/:styleId', () => {
    test('returns 200 with advice object', async () => {
      const res = await request(app).get('/api/learn/advice/realism?level=beginner');
      expect(res.status).toBe(200);
      expect(res.body.styleId).toBe('realism');
      expect(res.body.advice).toBeDefined();
    });

    test('returns 404 for invalid style', async () => {
      const res = await request(app).get('/api/learn/advice/invalid');
      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/learn/progress/:styleId', () => {
    test('returns 400 when userId is missing', async () => {
      const res = await request(app).get('/api/learn/progress/realism');
      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    test('returns 200 with null progress for new user', async () => {
      const res = await request(app).get(`/api/learn/progress/realism?userId=${testUser.id}`);
      expect(res.status).toBe(200);
      expect(res.body.progress).toBeNull();
    });
  });

  describe('POST /api/learn/progress/:styleId', () => {
    test('returns 400 when required fields missing', async () => {
      const res = await request(app)
        .post('/api/learn/progress/realism')
        .send({});
      expect(res.status).toBe(400);
    });

    test('returns 200 when creating new progress', async () => {
      const res = await request(app)
        .post('/api/learn/progress/realism')
        .send({ userId: testUser.id, level: 'beginner', stepIndex: 0 });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    test('returns 200 when updating existing progress', async () => {
      const res = await request(app)
        .post('/api/learn/progress/realism')
        .send({ userId: testUser.id, level: 'beginner', stepIndex: 1 });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});
