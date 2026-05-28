const NodeCache = require('node-cache');

const ttl = parseInt(process.env.CACHE_TTL, 10) || 600; // seconds
const cache = new NodeCache({ stdTTL: ttl, checkperiod: ttl * 0.2 });

/**
 * Builds a deterministic cache key from location + date range.
 */
const buildKey = (location, startDate, endDate) =>
  `weather:${location.toLowerCase().trim()}:${startDate}:${endDate}`;

/**
 * Returns cached data or null.
 */
const get = (location, startDate, endDate) => {
  const key = buildKey(location, startDate, endDate);
  const value = cache.get(key);
  if (value) {
    console.log(`[Cache] HIT  → ${key}`);
    return value;
  }
  console.log(`[Cache] MISS → ${key}`);
  return null;
};

/**
 * Stores data in the cache.
 */
const set = (location, startDate, endDate, data) => {
  const key = buildKey(location, startDate, endDate);
  cache.set(key, data);
  console.log(`[Cache] SET  → ${key}  (TTL ${ttl}s)`);
};

/**
 * Invalidates a specific cache entry.
 */
const invalidate = (location, startDate, endDate) => {
  const key = buildKey(location, startDate, endDate);
  cache.del(key);
  console.log(`[Cache] DEL  → ${key}`);
};

/**
 * Flushes the entire cache.
 */
const flush = () => {
  cache.flushAll();
  console.log('[Cache] FLUSHED');
};

/**
 * Returns the number of cached keys.
 */
const getKeyCount = () => cache.keys().length;

module.exports = { get, set, invalidate, flush, getKeyCount };
