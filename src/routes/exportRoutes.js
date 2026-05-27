const { Router } = require('express');
const WeatherRecord = require('../models/WeatherRecord');
const { formatRecordResponse } = require('../utils/formatter');

const router = Router();

// ── Helper: fetch all records and format ─────────────────
const fetchAllRecords = async () => {
  const docs = await WeatherRecord.find().sort({ createdAt: -1 }).lean();
  return docs.map((doc) => {
    doc.id = doc._id;
    delete doc._id;
    delete doc.__v;
    return {
      id: doc.id,
      location: {
        input: doc.inputLocation,
        resolved: doc.resolvedLocation,
        latitude: doc.latitude,
        longitude: doc.longitude,
      },
      dateRange: doc.dateRange,
      weather: doc.weather,
      forecast: doc.forecast,
      airQuality: doc.airQuality,
      timezone: doc.timezone,
      maps: doc.maps,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    };
  });
};

// ── CSV helper ───────────────────────────────────────────
const escapeCSV = (value) => {
  if (value == null) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

// ═══════════════════════════════════════════════════════════
// GET /api/export/json
// ═══════════════════════════════════════════════════════════
router.get('/json', async (req, res, next) => {
  try {
    const records = await fetchAllRecords();

    const exportData = {
      exportedAt: new Date().toISOString(),
      totalRecords: records.length,
      records,
    };

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="weather_export_${Date.now()}.json"`
    );

    res.json({
      success: true,
      message: records.length
        ? `Exported ${records.length} weather record(s) as JSON.`
        : 'No weather records found to export.',
      data: exportData,
    });
  } catch (error) {
    next(error);
  }
});

// ═══════════════════════════════════════════════════════════
// GET /api/export/csv
// ═══════════════════════════════════════════════════════════
router.get('/csv', async (req, res, next) => {
  try {
    const records = await fetchAllRecords();

    if (records.length === 0) {
      return res.json({
        success: true,
        message: 'No weather records found to export.',
        data: null,
      });
    }

    const headers = [
      'ID',
      'Input Location',
      'Resolved Location',
      'Latitude',
      'Longitude',
      'Start Date',
      'End Date',
      'Temperature (°C)',
      'Feels Like (°C)',
      'Condition',
      'Humidity (%)',
      'Wind (kph)',
      'Pressure (mb)',
      'UV Index',
      'Visibility (km)',
      'PM2.5',
      'PM10',
      'CO',
      'NO2',
      'O3',
      'SO2',
      'Timezone',
      'Local Time',
      'Google Maps Link',
      'Created At',
      'Updated At',
    ];

    const rows = records.map((r) => [
      r.id,
      r.location.input,
      r.location.resolved,
      r.location.latitude,
      r.location.longitude,
      r.dateRange?.startDate,
      r.dateRange?.endDate,
      r.weather?.temperatureC,
      r.weather?.feelsLikeC,
      r.weather?.condition,
      r.weather?.humidity,
      r.weather?.windKph,
      r.weather?.pressureMb,
      r.weather?.uv,
      r.weather?.visibilityKm,
      r.airQuality?.pm25,
      r.airQuality?.pm10,
      r.airQuality?.co,
      r.airQuality?.no2,
      r.airQuality?.o3,
      r.airQuality?.so2,
      r.timezone?.zoneName,
      r.timezone?.localTime,
      r.maps?.googleMapsLink,
      r.createdAt,
      r.updatedAt,
    ]);

    const csv =
      headers.map(escapeCSV).join(',') +
      '\n' +
      rows.map((row) => row.map(escapeCSV).join(',')).join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="weather_export_${Date.now()}.csv"`
    );

    res.send(csv);
  } catch (error) {
    next(error);
  }
});

// ═══════════════════════════════════════════════════════════
// GET /api/export/markdown
// ═══════════════════════════════════════════════════════════
router.get('/markdown', async (req, res, next) => {
  try {
    const records = await fetchAllRecords();

    if (records.length === 0) {
      return res.json({
        success: true,
        message: 'No weather records found to export.',
        data: null,
      });
    }

    let md = `# 🌤 Weather Intelligence Export Report\n\n`;
    md += `> Generated on **${new Date().toISOString()}**  \n`;
    md += `> Total Records: **${records.length}**\n\n`;
    md += `---\n\n`;

    records.forEach((r, idx) => {
      md += `## Record ${idx + 1} — ${r.location.resolved}\n\n`;

      md += `### 📍 Location\n\n`;
      md += `| Field | Value |\n`;
      md += `|-------|-------|\n`;
      md += `| Input | ${r.location.input} |\n`;
      md += `| Resolved | ${r.location.resolved} |\n`;
      md += `| Latitude | ${r.location.latitude} |\n`;
      md += `| Longitude | ${r.location.longitude} |\n`;
      md += `| Google Maps | [Open Map](${r.maps?.googleMapsLink || 'N/A'}) |\n\n`;

      md += `### 📅 Date Range\n\n`;
      md += `- **Start:** ${r.dateRange?.startDate || 'N/A'}\n`;
      md += `- **End:** ${r.dateRange?.endDate || 'N/A'}\n\n`;

      md += `### 🌡 Current Weather\n\n`;
      md += `| Metric | Value |\n`;
      md += `|--------|-------|\n`;
      md += `| Temperature | ${r.weather?.temperatureC ?? 'N/A'}°C |\n`;
      md += `| Feels Like | ${r.weather?.feelsLikeC ?? 'N/A'}°C |\n`;
      md += `| Condition | ${r.weather?.condition ?? 'N/A'} |\n`;
      md += `| Humidity | ${r.weather?.humidity ?? 'N/A'}% |\n`;
      md += `| Wind | ${r.weather?.windKph ?? 'N/A'} kph |\n`;
      md += `| Pressure | ${r.weather?.pressureMb ?? 'N/A'} mb |\n`;
      md += `| UV Index | ${r.weather?.uv ?? 'N/A'} |\n`;
      md += `| Visibility | ${r.weather?.visibilityKm ?? 'N/A'} km |\n\n`;

      if (r.forecast && r.forecast.length > 0) {
        md += `### 📆 Forecast\n\n`;
        md += `| Date | Max °C | Min °C | Avg °C | Condition | Wind (kph) | Humidity (%) | Rain (%) | UV |\n`;
        md += `|------|--------|--------|--------|-----------|------------|--------------|----------|----|\n`;
        r.forecast.forEach((f) => {
          md += `| ${f.date} | ${f.maxTempC ?? '-'} | ${f.minTempC ?? '-'} | ${f.avgTempC ?? '-'} | ${f.condition ?? '-'} | ${f.maxWindKph ?? '-'} | ${f.avgHumidity ?? '-'} | ${f.chanceOfRain ?? '-'} | ${f.uv ?? '-'} |\n`;
        });
        md += '\n';
      }

      md += `### 🏭 Air Quality\n\n`;
      md += `| Pollutant | Value |\n`;
      md += `|-----------|-------|\n`;
      md += `| PM2.5 | ${r.airQuality?.pm25 ?? 'N/A'} |\n`;
      md += `| PM10 | ${r.airQuality?.pm10 ?? 'N/A'} |\n`;
      md += `| CO | ${r.airQuality?.co ?? 'N/A'} |\n`;
      md += `| NO₂ | ${r.airQuality?.no2 ?? 'N/A'} |\n`;
      md += `| O₃ | ${r.airQuality?.o3 ?? 'N/A'} |\n`;
      md += `| SO₂ | ${r.airQuality?.so2 ?? 'N/A'} |\n\n`;

      md += `### 🕐 Timezone\n\n`;
      md += `- **Zone:** ${r.timezone?.zoneName ?? 'N/A'}\n`;
      md += `- **Local Time:** ${r.timezone?.localTime ?? 'N/A'}\n\n`;

      md += `---\n\n`;
    });

    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="weather_export_${Date.now()}.md"`
    );

    res.send(md);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
