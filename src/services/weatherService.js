const axios = require('axios');
const { resolveLocation } = require('./geocodingService');
const cacheService = require('./cacheService');
const { formatWeatherRecord } = require('../utils/formatter');

const BASE_URL = process.env.WEATHER_API_BASE_URL || 'https://api.weatherapi.com/v1';
const API_KEY = process.env.WEATHER_API_KEY;

// ── Internal helpers ─────────────────────────────────────

/**
 * Calculates the number of forecast days needed (clamped to WeatherAPI's
 * free-tier maximum of 14 days).
 */
const calcForecastDays = (startDate, endDate) => {
  const diff = Math.ceil(
    (new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)
  );
  return Math.min(Math.max(diff + 1, 1), 14);
};

/**
 * Fetches current weather + forecast + AQI from WeatherAPI in a single call.
 *
 * The `forecast.json` endpoint returns location, current, and forecast blocks
 * when called with `days` and `aqi=yes`.
 */
const fetchWeatherData = async (coordQuery, forecastDays) => {
  try {
    const { data } = await axios.get(`${BASE_URL}/forecast.json`, {
      params: {
        key: API_KEY,
        q: coordQuery,
        days: forecastDays,
        aqi: 'yes',
        alerts: 'no',
      },
    });

    return data; // { location, current, forecast }
  } catch (error) {
    const msg =
      error.response?.data?.error?.message ||
      error.message ||
      'Unknown WeatherAPI error';
    const err = new Error(`Weather data fetch failed: ${msg}`);
    err.statusCode = 502;
    throw err;
  }
};

// ── Public API ───────────────────────────────────────────

/**
 * Orchestrates the full weather-intelligence pipeline:
 *   1. Check cache
 *   2. Resolve location via geocoding
 *   3. Fetch weather + forecast + AQI
 *   4. Normalise into canonical record payload
 *   5. Cache the result
 *
 * @param {string} location  - raw user input
 * @param {string} startDate - YYYY-MM-DD
 * @param {string} endDate   - YYYY-MM-DD
 * @returns {object} Normalised record data (ready for Mongoose `create`)
 */
const getWeatherIntelligence = async (location, startDate, endDate) => {
  // 1 ─ Cache lookup
  const cached = cacheService.get(location, startDate, endDate);
  if (cached) return { ...cached, _fromCache: true };

  // 2 ─ Geocoding
  const geo = await resolveLocation(location);

  // 3 ─ Weather + AQI + Forecast
  const forecastDays = calcForecastDays(startDate, endDate);
  const raw = await fetchWeatherData(geo.resolvedQuery, forecastDays);

  // 4 ─ Normalise
  const record = formatWeatherRecord({
    inputLocation: location,
    locationData: {
      ...raw.location,
      lat: geo.lat,
      lon: geo.lon,
      name: geo.name,
      region: geo.region,
      country: geo.country,
    },
    current: raw.current,
    forecastDays: raw.forecast?.forecastday ?? [],
    startDate,
    endDate,
  });

  // 5 ─ Cache store
  cacheService.set(location, startDate, endDate, record);

  return record;
};

module.exports = { getWeatherIntelligence };
