require('dotenv').config();
const request = require('supertest');
const app = require('../src/app');
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
beforeAll(async () => {
  await connectDB();
});

describe('Health Endpoint', () => {
  test('GET /health should return success response', async () => {
    const response = await request(app)
      .get('/health')
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.message).toBeDefined();
    expect(response.body.data).toBeDefined();
    expect(response.body.data.uptime).toBeDefined();
    expect(response.body.data.timestamp).toBeDefined();
  });

  test('GET /health should include database connection status', async () => {
    const response = await request(app)
      .get('/health')
      .expect(200);

    expect(response.body.data.database).toBeDefined();
  });

  test('GET /health should include memory usage', async () => {
    const response = await request(app)
      .get('/health')
      .expect(200);

    expect(response.body.data.memoryUsage).toBeDefined();
    expect(response.body.data.memoryUsage.rss).toBeDefined();
    expect(response.body.data.memoryUsage.heapUsed).toBeDefined();
    expect(response.body.data.memoryUsage.heapTotal).toBeDefined();
  });
});

describe('Metrics Endpoint', () => {
  test('GET /metrics should return success response', async () => {
    const response = await request(app)
      .get('/metrics')
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.message).toBeDefined();
    expect(response.body.data).toBeDefined();
  });

  test('GET /metrics should include cache stats', async () => {
    const response = await request(app)
      .get('/metrics')
      .expect(200);

    expect(response.body.data.cacheStats).toBeDefined();
    expect(response.body.data.cacheStats.keys).toBeDefined();
  });

  test('GET /metrics should include process information', async () => {
    const response = await request(app)
      .get('/metrics')
      .expect(200);

    expect(response.body.data.process).toBeDefined();
    expect(response.body.data.process.uptime).toBeDefined();
    expect(response.body.data.process.memoryUsage).toBeDefined();
  });
});

describe('Weather API', () => {
  test('GET /api/weather should return records with pagination', async () => {
    const response = await request(app)
      .get('/api/weather?page=1&limit=10')
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.pagination).toBeDefined();
    expect(response.body.data).toBeInstanceOf(Array);
  });

  test('GET /api/weather should support city filtering', async () => {
    const response = await request(app)
      .get('/api/weather?page=1&limit=10&city=London')
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.pagination).toBeDefined();
  });
});

describe('Not Found Handling', () => {
  test('GET /nonexistent should return 404', async () => {
    const response = await request(app)
      .get('/nonexistent')
      .expect(404);

    expect(response.body.success).toBe(false);
  });
});


afterAll(async () => {
  await mongoose.connection.close();
});