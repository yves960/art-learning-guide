const request = require('supertest');
const app = require('../../src/index');
const { createTestUser, resetDatabase } = require('../helpers/reset-database');

describe('Practice API', () => {
  let testUser;

  beforeAll(done => {
    resetDatabase();
    createTestUser((err, user) => {
      if (err) return done(err);
      testUser = user;
      done();
    });
  });

  describe('GET /api/practice/list', () => {
    test('returns 400 when userId is missing', async () => {
      const res = await request(app).get('/api/practice/list');
      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    test('returns 400 when userId is not numeric', async () => {
      const res = await request(app).get('/api/practice/list?userId=test');
      expect(res.status).toBe(400);
      expect(res.body.error.message).toBe('用户ID无效');
    });

    test('returns 200 with empty array for new user', async () => {
      const res = await request(app).get(`/api/practice/list?userId=${testUser.id}`);
      expect(res.status).toBe(200);
      expect(res.body.records).toBeDefined();
      expect(Array.isArray(res.body.records)).toBe(true);
    });

    test('returns 200 with pagination params', async () => {
      const res = await request(app).get(`/api/practice/list?userId=${testUser.id}&limit=10&offset=0`);
      expect(res.status).toBe(200);
    });

    test('returns 200 with styleId filter', async () => {
      const res = await request(app).get(`/api/practice/list?userId=${testUser.id}&styleId=realism`);
      expect(res.status).toBe(200);
    });
  });

  describe('POST /api/practice/create', () => {
    test('returns 400 when required fields missing', async () => {
      const res = await request(app)
        .post('/api/practice/create')
        .send({});
      expect(res.status).toBe(400);
    });

    test('returns 200 when creating practice record', async () => {
      const res = await request(app)
        .post('/api/practice/create')
        .send({
          userId: testUser.id,
          styleId: 'realism',
          practiceType: '临摹',
          content: 'Test practice content'
        });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.id).toBeDefined();
    });
  });

  describe('GET /api/practice/suggestion/:styleId', () => {
    test('returns 200 with suggestion for realism', async () => {
      const res = await request(app).get('/api/practice/suggestion/realism?level=beginner');
      expect(res.status).toBe(200);
      expect(res.body.styleId).toBe('realism');
      expect(res.body.suggestion).toBeDefined();
      expect(res.body.currentStep).toBeDefined();
    });

    test('returns 200 for impressionism', async () => {
      const res = await request(app).get('/api/practice/suggestion/impressionism');
      expect(res.status).toBe(200);
    });

    test('returns 404 for invalid style', async () => {
      const res = await request(app).get('/api/practice/suggestion/invalid');
      expect(res.status).toBe(404);
    });
  });
});
