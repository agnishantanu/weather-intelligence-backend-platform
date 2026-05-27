const WeatherRecord = require('../models/WeatherRecord');
const { getWeatherIntelligence } = require('../services/weatherService');
const { formatRecordResponse } = require('../utils/formatter');

// ─── CREATE ──────────────────────────────────────────────
// POST /api/weather
const createWeatherRecord = async (req, res, next) => {
  try {
    const { location, startDate, endDate } = req.body;

    // Orchestrate fetch → normalise → (cache is handled inside the service)
    const payload = await getWeatherIntelligence(location, startDate, endDate);

    // Strip internal flag before persisting
    const { _fromCache, ...cleanPayload } = payload;

    const record = await WeatherRecord.create(cleanPayload);

    res.status(201).json({
      success: true,
      message: 'Weather record created successfully.',
      fromCache: !!_fromCache,
      data: formatRecordResponse(record),
    });
  } catch (error) {
    next(error);
  }
};

// ─── READ ALL (with pagination + filtering) ──────────────
// GET /api/weather
const getAllWeatherRecords = async (req, res, next) => {
  try {
    const { page, limit, city, aqi_gt, temp_gt } = req.query;

    // Build dynamic filter
    const filter = {};

    if (city) {
      filter.resolvedLocation = { $regex: city, $options: 'i' };
    }
    if (aqi_gt !== undefined) {
      filter['airQuality.pm25'] = { $gt: Number(aqi_gt) };
    }
    if (temp_gt !== undefined) {
      filter['weather.temperatureC'] = { $gt: Number(temp_gt) };
    }

    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      WeatherRecord.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      WeatherRecord.countDocuments(filter),
    ]);

    res.json({
      success: true,
      message: `Retrieved ${records.length} weather record(s).`,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      data: records.map((r) => {
        // Manually add `id` for lean docs
        r.id = r._id;
        delete r._id;
        delete r.__v;
        return {
          id: r.id,
          location: {
            input: r.inputLocation,
            resolved: r.resolvedLocation,
            latitude: r.latitude,
            longitude: r.longitude,
          },
          dateRange: r.dateRange,
          weather: r.weather,
          forecast: r.forecast,
          airQuality: r.airQuality,
          timezone: r.timezone,
          maps: r.maps,
          createdAt: r.createdAt,
          updatedAt: r.updatedAt,
        };
      }),
    });
  } catch (error) {
    next(error);
  }
};

// ─── READ ONE ────────────────────────────────────────────
// GET /api/weather/:id
const getWeatherRecordById = async (req, res, next) => {
  try {
    const record = await WeatherRecord.findById(req.params.id);

    if (!record) {
      const err = new Error('Weather record not found.');
      err.statusCode = 404;
      throw err;
    }

    res.json({
      success: true,
      message: 'Weather record retrieved successfully.',
      data: formatRecordResponse(record),
    });
  } catch (error) {
    next(error);
  }
};

// ─── UPDATE ──────────────────────────────────────────────
// PUT /api/weather/:id
const updateWeatherRecord = async (req, res, next) => {
  try {
    const existing = await WeatherRecord.findById(req.params.id);

    if (!existing) {
      const err = new Error('Weather record not found.');
      err.statusCode = 404;
      throw err;
    }

    const { location, startDate, endDate } = req.body;

    // Determine whether we need to re-fetch from external API
    const locationChanged =
      location && location !== existing.inputLocation;
    const datesChanged =
      (startDate && startDate !== existing.dateRange.startDate) ||
      (endDate && endDate !== existing.dateRange.endDate);

    let updateData;

    if (locationChanged || datesChanged) {
      // Re-fetch fresh data from external API
      const resolvedLocation = location || existing.inputLocation;
      const resolvedStart = startDate || existing.dateRange.startDate;
      const resolvedEnd = endDate || existing.dateRange.endDate;

      const payload = await getWeatherIntelligence(
        resolvedLocation,
        resolvedStart,
        resolvedEnd
      );
      const { _fromCache, ...cleanPayload } = payload;
      updateData = cleanPayload;
    } else {
      // Shallow update only (no external fetch needed)
      updateData = req.body;
    }

    const updated = await WeatherRecord.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Weather record updated successfully.',
      data: formatRecordResponse(updated),
    });
  } catch (error) {
    next(error);
  }
};

// ─── DELETE ──────────────────────────────────────────────
// DELETE /api/weather/:id
const deleteWeatherRecord = async (req, res, next) => {
  try {
    const record = await WeatherRecord.findByIdAndDelete(req.params.id);

    if (!record) {
      const err = new Error('Weather record not found.');
      err.statusCode = 404;
      throw err;
    }

    res.json({
      success: true,
      message: 'Weather record deleted successfully.',
      data: { id: record._id },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createWeatherRecord,
  getAllWeatherRecords,
  getWeatherRecordById,
  updateWeatherRecord,
  deleteWeatherRecord,
};
