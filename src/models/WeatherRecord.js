const mongoose = require('mongoose');

const airQualitySchema = new mongoose.Schema(
  {
    pm25: { type: Number, default: null },
    pm10: { type: Number, default: null },
    co: { type: Number, default: null },
    no2: { type: Number, default: null },
    o3: { type: Number, default: null },
    so2: { type: Number, default: null },
  },
  { _id: false }
);

const weatherSchema = new mongoose.Schema(
  {
    temperatureC: { type: Number, required: true },
    feelsLikeC: { type: Number, default: null },
    condition: { type: String, required: true },
    humidity: { type: Number, default: null },
    windKph: { type: Number, default: null },
    pressureMb: { type: Number, default: null },
    uv: { type: Number, default: null },
    visibilityKm: { type: Number, default: null },
  },
  { _id: false }
);

const forecastDaySchema = new mongoose.Schema(
  {
    date: { type: String, required: true },
    maxTempC: { type: Number, default: null },
    minTempC: { type: Number, default: null },
    avgTempC: { type: Number, default: null },
    condition: { type: String, default: null },
    maxWindKph: { type: Number, default: null },
    avgHumidity: { type: Number, default: null },
    chanceOfRain: { type: Number, default: null },
    uv: { type: Number, default: null },
  },
  { _id: false }
);

const timezoneSchema = new mongoose.Schema(
  {
    zoneName: { type: String, default: null },
    localTime: { type: String, default: null },
    utcOffset: { type: String, default: null },
  },
  { _id: false }
);

const mapsSchema = new mongoose.Schema(
  {
    googleMapsLink: { type: String, default: null },
  },
  { _id: false }
);

const weatherRecordSchema = new mongoose.Schema(
  {
    inputLocation: { type: String, required: true },
    resolvedLocation: { type: String, required: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    dateRange: {
      startDate: { type: String, required: true },
      endDate: { type: String, required: true },
    },
    weather: { type: weatherSchema, required: true },
    forecast: { type: [forecastDaySchema], default: [] },
    airQuality: { type: airQualitySchema, default: () => ({}) },
    timezone: { type: timezoneSchema, default: () => ({}) },
    maps: { type: mapsSchema, default: () => ({}) },
  },
  {
    timestamps: true, // auto createdAt / updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual "id" that mirrors _id for clean JSON output
weatherRecordSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('WeatherRecord', weatherRecordSchema);
