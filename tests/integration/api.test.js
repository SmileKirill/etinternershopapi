/**
 * Integration tests require a running PostgreSQL with DATABASE_URL set.
 * For CI / local without DB they are skipped unless RUN_INTEGRATION=1.
 *
 * To run fully:
 *   DATABASE_URL=... RUN_INTEGRATION=1 npm run test:integration
 */

const request = require('supertest');

const runIntegration = process.env.RUN_INTEGRATION === '1';

(runIntegration ? describe : describe.skip)('API integration', () => {
  let app;
  let adminToken;
  let userToken;
  let productId;
  let categoryId;

  beforeAll(async () => {
    // Ensure env
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_key_for_tests';
    app = require('../../src/app');
  });

  describe('Health', () => {
    it('GET /api/health -> 200', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.status).toBe('ok');
    });
  });

  describe('Auth', () => {
    it('POST /api/auth/register -> 201', async () => {
      const email = `test_${Date.now()}@example.com`;
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email, password: 'test123', name: 'Test User' });
      expect(res.status).toBe(201);
      expect(res.body.data.token).toBeDefined();
      userToken = res.body.data.token;
    });

    it('POST /api/auth/register duplicate -> 400', async () => {
      const email = `dup_${Date.now()}@example.com`;
      await request(app)
        .post('/api/auth/register')
        .send({ email, password: 'test123', name: 'A' });
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email, password: 'test123', name: 'B' });
      expect(res.status).toBe(400);
    });

    it('POST /api/auth/login invalid -> 401', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'noone@example.com', password: 'wrong' });
      expect(res.status).toBe(401);
    });

    it('POST /api/auth/login missing fields -> 400', async () => {
      const res = await request(app).post('/api/auth/login').send({});
      expect(res.status).toBe(400);
    });

    it('GET /api/auth/me without token -> 401', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(401);
    });

    it('GET /api/auth/me with token -> 200', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data.user).toBeDefined();
    });
  });

  describe('Products (public)', () => {
    it('GET /api/products -> 200', async () => {
      const res = await request(app).get('/api/products');
      expect(res.status).toBe(200);
      expect(res.body.data.products).toBeDefined();
    });

    it('GET /api/products/:id not found -> 404', async () => {
      const res = await request(app).get('/api/products/00000000-0000-0000-0000-000000000000');
      expect(res.status).toBe(404);
    });
  });

  describe('Products (admin)', () => {
    beforeAll(async () => {
      // Login as seeded admin if available, else create
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@shop.local', password: 'admin123' });
      if (loginRes.status === 200) {
        adminToken = loginRes.body.data.token;
      } else {
        // fallback: register and manually would need DB role change; skip admin tests
        adminToken = null;
      }
    });

    it('POST /api/products without auth -> 401', async () => {
      const res = await request(app).post('/api/products').send({ name: 'X', price: 10 });
      expect(res.status).toBe(401);
    });

    it('POST /api/products as user -> 403', async () => {
      if (!userToken) return;
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ name: 'X', price: 10 });
      expect(res.status).toBe(403);
    });

    it('POST /api/products as admin -> 201', async () => {
      if (!adminToken) return;
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: `Test Product ${Date.now()}`, price: 999, stock: 5 });
      expect(res.status).toBe(201);
      productId = res.body.data.id;
    });

    it('PUT /api/products/:id as admin -> 200', async () => {
      if (!adminToken || !productId) return;
      const res = await request(app)
        .put(`/api/products/${productId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ price: 1099 });
      expect(res.status).toBe(200);
    });

    it('DELETE /api/products/:id as admin -> 200', async () => {
      if (!adminToken || !productId) return;
      const res = await request(app)
        .delete(`/api/products/${productId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
    });
  });

  describe('Cart', () => {
    it('GET /api/cart without auth -> 401', async () => {
      const res = await request(app).get('/api/cart');
      expect(res.status).toBe(401);
    });

    it('GET /api/cart with auth -> 200', async () => {
      if (!userToken) return;
      const res = await request(app)
        .get('/api/cart')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data.items).toBeDefined();
    });
  });

  describe('Orders', () => {
    it('POST /api/orders without auth -> 401', async () => {
      const res = await request(app).post('/api/orders').send({ address: 'Addr' });
      expect(res.status).toBe(401);
    });

    it('GET /api/orders/my with auth -> 200', async () => {
      if (!userToken) return;
      const res = await request(app)
        .get('/api/orders/my')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
    });
  });

  describe('Categories', () => {
    it('GET /api/categories -> 200', async () => {
      const res = await request(app).get('/api/categories');
      expect(res.status).toBe(200);
    });
  });

  describe('404', () => {
    it('unknown route -> 404', async () => {
      const res = await request(app).get('/api/unknown-route-xyz');
      expect(res.status).toBe(404);
    });
  });
});
