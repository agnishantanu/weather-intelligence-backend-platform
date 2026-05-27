const Joi = require('joi');
const mongoose = require('mongoose');

// ── Reusable date string pattern (YYYY-MM-DD) ────────────
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

// ── CREATE / UPDATE body ─────────────────────────────────
const weatherBodySchema = Joi.object({
  location: Joi.string().trim().min(1).max(200).required().messages({
    'string.empty': 'Location must not be empty.',
    'any.required': 'Location is required.',
    'string.max': 'Location must be at most 200 characters.',
  }),

  startDate: Joi.string().pattern(datePattern).required().messages({
    'string.pattern.base': 'startDate must follow YYYY-MM-DD format.',
    'any.required': 'startDate is required.',
  }),

  endDate: Joi.string().pattern(datePattern).required().messages({
    'string.pattern.base': 'endDate must follow YYYY-MM-DD format.',
    'any.required': 'endDate is required.',
  }),
}).custom((value, helpers) => {
  const start = new Date(value.startDate);
  const end = new Date(value.endDate);

  // Check that the parsed dates are actually valid calendar dates
  if (Number.isNaN(start.getTime())) {
    return helpers.error('any.invalid', { message: 'startDate is not a valid calendar date.' });
  }
  if (Number.isNaN(end.getTime())) {
    return helpers.error('any.invalid', { message: 'endDate is not a valid calendar date.' });
  }

  if (end < start) {
    return helpers.error('any.invalid', { message: 'endDate must not be before startDate.' });
  }

  // Reject absurdly large ranges (> 30 days)
  const diffDays = (end - start) / (1000 * 60 * 60 * 24);
  if (diffDays > 30) {
    return helpers.error('any.invalid', {
      message: 'Date range must not exceed 30 days.',
    });
  }

  return value;
}).messages({
  'any.invalid': '{{#message}}',
});

// ── Mongo ObjectId param ─────────────────────────────────
const idParamSchema = Joi.object({
  id: Joi.string()
    .custom((value, helpers) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        return helpers.error('any.invalid', { message: 'Invalid record ID format.' });
      }
      return value;
    })
    .required(),
}).messages({
  'any.invalid': '{{#message}}',
});

// ── Query params for GET /api/weather ────────────────────
const weatherQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  city: Joi.string().trim().max(200),
  aqi_gt: Joi.number(),
  temp_gt: Joi.number(),
});

// ── Middleware factories ─────────────────────────────────

/**
 * Returns an Express middleware that validates `req[source]` against the
 * provided Joi schema, merging validated values back into the request.
 */
const validate = (schema, source = 'body') => (req, _res, next) => {
  const { error, value } = schema.validate(req[source], {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const messages = error.details.map((d) => d.message);
    const err = new Error(messages.join(' | '));
    err.statusCode = 400;
    return next(err);
  }

  req[source] = value;
  next();
};

module.exports = {
  validateBody: validate(weatherBodySchema, 'body'),
  validateIdParam: validate(idParamSchema, 'params'),
  validateQuery: validate(weatherQuerySchema, 'query'),
};
