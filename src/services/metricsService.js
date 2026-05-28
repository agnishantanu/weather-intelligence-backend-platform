const mongoose = require('mongoose');
const { getKeyCount } = require('./cacheService');

/**
 * Get application metrics including uptime, memory usage, and cache stats
 */
const getApplicationMetrics = () => {
  const memUsage = process.memoryUsage();
  const uptime = process.uptime();

  // Convert uptime to readable format
  const hours = Math.floor(uptime / 3600);
  const minutes = Math.floor((uptime % 3600) / 60);
  const seconds = Math.floor(uptime % 60);
  const uptimeFormatted = `${hours}h ${minutes}m ${seconds}s`;

  return {
    uptime: uptimeFormatted,
    memoryUsage: {
      rss: `${Math.round(memUsage.rss / 1024 / 1024)} MB`,
      heapUsed: `${Math.round(memUsage.heapUsed / 1024 / 1024)} MB`,
      heapTotal: `${Math.round(memUsage.heapTotal / 1024 / 1024)} MB`,
      external: `${Math.round(memUsage.external / 1024 / 1024)} MB`,
    },
  };
};

/**
 * Get cache statistics
 */
const getCacheStats = () => {
  return {
    keys: getKeyCount(),
  };
};

/**
 * Check database connection status
 */
const getDatabaseStatus = () => {
  const isConnected = mongoose.connection.readyState === 1;
  return isConnected ? 'connected' : 'disconnected';
};

module.exports = {
  getApplicationMetrics,
  getCacheStats,
  getDatabaseStatus,
};
