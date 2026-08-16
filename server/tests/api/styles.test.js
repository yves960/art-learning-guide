const request = require('supertest');
const app = require('../../src/index');

describe('Styles API', () => {
  describe('GET /api/styles', () => {
    test('returns 200 with styles and categories', async () => {
      const res = await request(app).get('/api/styles');
      expect(res.status).toBe(200);
      expect(res.body.styles).toBeDefined();
      expect(res.body.categories).toBeDefined();
      expect(Array.isArray(res.body.styles)).toBe(true);
      expect(Array.isArray(res.body.categories)).toBe(true);
      expect(res.body.styles.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/styles/featured', () => {
    test('returns 200 with up to 6 featured styles', async () => {
      const res = await request(app).get('/api/styles/featured');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.styles)).toBe(true);
      expect(res.body.styles.length).toBeGreaterThan(0);
      expect(res.body.styles.length).toBeLessThanOrEqual(6);
      expect(res.body.total).toBe(res.body.styles.length);
      expect(res.body.styles[0].id).toBeDefined();
      expect(res.body.styles[0].learningPath).toBeDefined();
    });

    test('respects limit query param', async () => {
      const res = await request(app).get('/api/styles/featured?limit=3');
      expect(res.status).toBe(200);
      expect(res.body.styles.length).toBeLessThanOrEqual(3);
    });

    test('does not shadow GET /api/styles/:styleId', async () => {
      const res = await request(app).get('/api/styles/realism');
      expect(res.status).toBe(200);
      expect(res.body.id).toBe('realism');
    });
  });

  describe('GET /api/styles/:styleId', () => {
    test('returns 200 for valid style (realism)', async () => {
      const res = await request(app).get('/api/styles/realism');
      expect(res.status).toBe(200);
      expect(res.body.id).toBe('realism');
      expect(res.body.name).toBe('写实主义');
      expect(res.body.features).toBeDefined();
      expect(res.body.representatives).toBeDefined();
      expect(res.body.learningPath).toBeDefined();
      expect(res.body.materials).toBeDefined();
    });

    test('returns 200 for impressionism', async () => {
      const res = await request(app).get('/api/styles/impressionism');
      expect(res.status).toBe(200);
      expect(res.body.id).toBe('impressionism');
    });

    test('returns 404 for invalid style', async () => {
      const res = await request(app).get('/api/styles/invalid_style');
      expect(res.status).toBe(404);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('GET /api/styles/category/:categoryId', () => {
    test('returns 200 for valid category (modernism)', async () => {
      const res = await request(app).get('/api/styles/category/modernism');
      expect(res.status).toBe(200);
      expect(res.body.category).toBeDefined();
      expect(res.body.styles).toBeDefined();
      expect(res.body.category.id).toBe('modernism');
      expect(Array.isArray(res.body.styles)).toBe(true);
    });

    test('returns 404 for invalid category', async () => {
      const res = await request(app).get('/api/styles/category/nonexistent');
      expect(res.status).toBe(404);
    });
  });
});
