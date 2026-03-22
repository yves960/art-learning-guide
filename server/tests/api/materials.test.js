const request = require('supertest');
const app = require('../../src/index');

describe('Materials API', () => {
  describe('GET /api/materials/:styleId', () => {
    test('returns 200 with materials for realism', async () => {
      const res = await request(app).get('/api/materials/realism');
      expect(res.status).toBe(200);
      expect(res.body.styleId).toBe('realism');
      expect(res.body.styleName).toBe('写实主义');
      expect(res.body.materials).toBeDefined();
      expect(res.body.materials.essential).toBeDefined();
      expect(res.body.materials.optional).toBeDefined();
    });

    test('returns 200 with materials for impressionism', async () => {
      const res = await request(app).get('/api/materials/impressionism');
      expect(res.status).toBe(200);
      expect(res.body.materials.essential.length).toBeGreaterThan(0);
    });

    test('returns 404 for invalid style', async () => {
      const res = await request(app).get('/api/materials/invalid_style');
      expect(res.status).toBe(404);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('GET /api/materials/:styleId/recommend', () => {
    test('returns 200 with low budget recommendation', async () => {
      const res = await request(app).get('/api/materials/realism/recommend?budget=low');
      expect(res.status).toBe(200);
      expect(res.body.budget).toBe('low');
      expect(res.body.recommendations).toBeDefined();
      expect(res.body.recommendations.essential).toBeDefined();
    });

    test('returns 200 with medium budget recommendation', async () => {
      const res = await request(app).get('/api/materials/realism/recommend?budget=medium');
      expect(res.status).toBe(200);
      expect(res.body.budget).toBe('medium');
    });

    test('returns 200 with high budget recommendation', async () => {
      const res = await request(app).get('/api/materials/realism/recommend?budget=high');
      expect(res.status).toBe(200);
      expect(res.body.budget).toBe('high');
    });

    test('defaults to medium budget', async () => {
      const res = await request(app).get('/api/materials/realism/recommend');
      expect(res.status).toBe(200);
      expect(res.body.budget).toBe('medium');
    });

    test('returns 404 for invalid style', async () => {
      const res = await request(app).get('/api/materials/invalid/recommend');
      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/materials/compare/:materialType', () => {
    test('returns 200 for pencil comparison', async () => {
      const res = await request(app).get('/api/materials/compare/pencil');
      expect(res.status).toBe(200);
      expect(res.body.types).toBeDefined();
      expect(Array.isArray(res.body.types)).toBe(true);
    });

    test('returns 200 for paint comparison', async () => {
      const res = await request(app).get('/api/materials/compare/paint');
      expect(res.status).toBe(200);
    });

    test('returns 200 for paper comparison', async () => {
      const res = await request(app).get('/api/materials/compare/paper');
      expect(res.status).toBe(200);
    });

    test('returns 404 for invalid material type', async () => {
      const res = await request(app).get('/api/materials/compare/invalid');
      expect(res.status).toBe(404);
    });
  });
});
