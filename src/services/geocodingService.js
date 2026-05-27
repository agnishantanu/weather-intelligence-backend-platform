const axios = require('axios');

const BASE_URL = process.env.WEATHER_API_BASE_URL || 'https://api.weatherapi.com/v1';
const API_KEY = process.env.WEATHER_API_KEY;

/**
 * Resolves a user-supplied location string (city, zip, landmark, coords)
 * into structured location data via WeatherAPI's search/autocomplete endpoint.
 *
 * @param {string} query - user-provided location string
 * @returns {object} First matching location entry from WeatherAPI
 * @throws {Error} 404 if no results
 */
const resolveLocation = async (query) => {
  try {
    const { data } = await axios.get(`${BASE_URL}/search.json`, {
      params: { key: API_KEY, q: query },
    });

    if (!data || data.length === 0) {
      const err = new Error(`Could not resolve location: "${query}". Please provide a valid city, postal code, landmark, or coordinates.`);
      err.statusCode = 404;
      throw err;
    }

    const match = data[0]; // best match

    return {
      name: match.name,
      region: match.region,
      country: match.country,
      lat: match.lat,
      lon: match.lon,
      resolvedQuery: `${match.lat},${match.lon}`, // canonical coord pair for downstream calls
    };
  } catch (error) {
    // Re-throw our own errors
    if (error.statusCode) throw error;

    const err = new Error(`Geocoding request failed: ${error.message}`);
    err.statusCode = 502;
    throw err;
  }
};

module.exports = { resolveLocation };
