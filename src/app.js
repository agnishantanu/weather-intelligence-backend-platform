const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const rateLimiter = require('./middleware/rateLimiter');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const weatherRoutes = require('./routes/weatherRoutes');
const exportRoutes = require('./routes/exportRoutes');
const {
  getApplicationMetrics,
  getCacheStats,
  getDatabaseStatus,
} = require('./services/metricsService');
const mongoose = require('mongoose');

const app = express();

// ─── Global Middleware ───────────────────────────────────
app.use(helmet()); // security headers
app.use(morgan('dev')); // HTTP request logging
app.use(express.json()); // JSON body parser
app.use(rateLimiter); // rate limiting

// ─── Swagger UI ──────────────────────────────────────────
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Weather Intelligence API Docs',
}));

// ─── Health Check ────────────────────────────────────────
app.get('/health', (_req, res) => {
  const metrics = getApplicationMetrics();
  const isDBConnected = getDatabaseStatus() === 'connected';

  res.json({
    success: true,
    message: 'Weather Intelligence Platform is healthy.',
    data: {
      uptime: metrics.uptime,
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      database: getDatabaseStatus(),
      cache: 'active',
      memoryUsage: metrics.memoryUsage,
    },
  });
});

// ─── Metrics Endpoint ────────────────────────────────────
app.get('/metrics', (_req, res) => {
  const metrics = getApplicationMetrics();
  const cacheStats = getCacheStats();

  res.json({
    success: true,
    message: 'Application metrics retrieved successfully.',
    data: {
      cacheStats,
      process: {
        uptime: metrics.uptime,
        memoryUsage: metrics.memoryUsage,
      },
    },
  });
});

// ─── API Routes ──────────────────────────────────────────
app.use('/api/weather', weatherRoutes);
app.use('/api/export', exportRoutes);

// ─── Error Handling ──────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

module.exports = app;
