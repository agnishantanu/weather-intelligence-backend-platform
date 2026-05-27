/**
 * Normalizes a raw WeatherAPI current-weather + forecast response into
 * the canonical shape stored in MongoDB and returned to clients.
 */

const { generateMapsLink } = require('./mapsGenerator');

// ── Current weather ──────────────────────────────────────
const formatCurrentWeather = (current) => {
  if (!current) return {};
  return {
    temperatureC: current.temp_c,
    feelsLikeC: current.feelslike_c,
    condition: current.condition?.text ?? 'Unknown',
    humidity: current.humidity,
    windKph: current.wind_kph,
    pressureMb: current.pressure_mb,
    uv: current.uv,
    visibilityKm: current.vis_km,
  };
};

// ── Air quality (from current.air_quality) ───────────────
const formatAirQuality = (aq) => {
  if (!aq) return {};
  return {
    pm25: aq.pm2_5 ?? null,
    pm10: aq.pm10 ?? null,
    co: aq.co ?? null,
    no2: aq.no2 ?? null,
    o3: aq.o3 ?? null,
    so2: aq.so2 ?? null,
  };
};

// ── Timezone (from location block) ───────────────────────
const formatTimezone = (location) => {
  if (!location) return {};
  return {
    zoneName: location.tz_id ?? null,
    localTime: location.localtime ?? null,
    utcOffset: location.utc_offset ?? null,
  };
};

// ── Forecast days ────────────────────────────────────────
const formatForecast = (forecastDays = []) =>
  forecastDays.map((fd) => ({
    date: fd.date,
    maxTempC: fd.day?.maxtemp_c ?? null,
    minTempC: fd.day?.mintemp_c ?? null,
    avgTempC: fd.day?.avgtemp_c ?? null,
    condition: fd.day?.condition?.text ?? null,
    maxWindKph: fd.day?.maxwind_kph ?? null,
    avgHumidity: fd.day?.avghumidity ?? null,
    chanceOfRain: fd.day?.daily_chance_of_rain ?? null,
    uv: fd.day?.uv ?? null,
  }));

// ── Master formatter ─────────────────────────────────────

/**
 * Merges raw API payloads + metadata into the normalised record shape.
 *
 * @param {object} opts
 * @param {string} opts.inputLocation  - user-provided location string
 * @param {object} opts.locationData   - WeatherAPI location block
 * @param {object} opts.current        - WeatherAPI current block
 * @param {Array}  opts.forecastDays   - WeatherAPI forecast.forecastday[]
 * @param {string} opts.startDate
 * @param {string} opts.endDate
 * @returns {object} Normalised record payload (ready for Mongoose)
 */
const formatWeatherRecord = ({
  inputLocation,
  locationData,
  current,
  forecastDays,
  startDate,
  endDate,
}) => {
  const lat = locationData?.lat;
  const lon = locationData?.lon;

  const resolved = [locationData?.name, locationData?.region, locationData?.country]
    .filter(Boolean)
    .join(', ');

  return {
    inputLocation,
    resolvedLocation: resolved || inputLocation,
    latitude: lat,
    longitude: lon,
    dateRange: { startDate, endDate },
    weather: formatCurrentWeather(current),
    forecast: formatForecast(forecastDays),
    airQuality: formatAirQuality(current?.air_quality),
    timezone: formatTimezone(locationData),
    maps: { googleMapsLink: generateMapsLink(lat, lon) },
  };
};

/**
 * Shapes a Mongoose document into the public JSON response.
 */
const formatRecordResponse = (doc) => {
  const obj = doc.toJSON ? doc.toJSON() : doc;
  return {
    id: obj.id ?? obj._id,
    location: {
      input: obj.inputLocation,
      resolved: obj.resolvedLocation,
      latitude: obj.latitude,
      longitude: obj.longitude,
    },
    dateRange: obj.dateRange,
    weather: obj.weather,
    forecast: obj.forecast,
    airQuality: obj.airQuality,
    timezone: obj.timezone,
    maps: obj.maps,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
};

module.exports = {
  formatWeatherRecord,
  formatRecordResponse,
};
