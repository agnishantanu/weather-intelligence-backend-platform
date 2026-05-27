/**
 * Generates a Google Maps link from latitude and longitude.
 *
 * @param {number} lat
 * @param {number} lon
 * @returns {string} Google Maps URL
 */
const generateMapsLink = (lat, lon) => {
  if (lat == null || lon == null) return null;
  return `https://www.google.com/maps?q=${lat},${lon}`;
};

module.exports = { generateMapsLink };
