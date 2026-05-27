const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Weather Intelligence Backend Platform',
      version: '1.0.0',
      description:
        'Production-grade REST API that fetches, enriches, caches, and manages weather intelligence data. ' +
        'Supports location resolution, air quality, timezone, forecast, and Google Maps integration.',
      contact: {
        name: 'API Support',
      },
      license: {
        name: 'MIT',
      },
    },
    servers: [
      {
        url: 'http://localhost:{port}',
        description: 'Local development server',
        variables: {
          port: {
            default: '3000',
          },
        },
      },
    ],
    tags: [
      {
        name: 'Weather',
        description: 'CRUD operations for weather intelligence records',
      },
      {
        name: 'Export',
        description: 'Export weather records in CSV, JSON, or Markdown format',
      },
      {
        name: 'Health',
        description: 'Server health check',
      },
    ],
    components: {
      schemas: {
        // ── Request schemas ────────────────────────────
        WeatherInput: {
          type: 'object',
          required: ['location', 'startDate', 'endDate'],
          properties: {
            location: {
              type: 'string',
              example: 'Mumbai',
              description: 'City name, postal/zip code, landmark, or coordinates (lat,lon)',
            },
            startDate: {
              type: 'string',
              format: 'date',
              example: '2026-05-27',
              description: 'Start date in YYYY-MM-DD format',
            },
            endDate: {
              type: 'string',
              format: 'date',
              example: '2026-05-29',
              description: 'End date in YYYY-MM-DD format',
            },
          },
        },

        // ── Sub-schemas ────────────────────────────────
        LocationResponse: {
          type: 'object',
          properties: {
            input: { type: 'string', example: 'Mumbai' },
            resolved: { type: 'string', example: 'Mumbai, Maharashtra, India' },
            latitude: { type: 'number', example: 19.07 },
            longitude: { type: 'number', example: 72.87 },
          },
        },
        DateRange: {
          type: 'object',
          properties: {
            startDate: { type: 'string', example: '2026-05-27' },
            endDate: { type: 'string', example: '2026-05-29' },
          },
        },
        WeatherData: {
          type: 'object',
          properties: {
            temperatureC: { type: 'number', example: 33 },
            feelsLikeC: { type: 'number', example: 36 },
            condition: { type: 'string', example: 'Hazy' },
            humidity: { type: 'number', example: 61 },
            windKph: { type: 'number', example: 18 },
            pressureMb: { type: 'number', example: 1008 },
            uv: { type: 'number', example: 8 },
            visibilityKm: { type: 'number', example: 6 },
          },
        },
        ForecastDay: {
          type: 'object',
          properties: {
            date: { type: 'string', example: '2026-05-27' },
            maxTempC: { type: 'number', example: 35 },
            minTempC: { type: 'number', example: 28 },
            avgTempC: { type: 'number', example: 31 },
            condition: { type: 'string', example: 'Partly cloudy' },
            maxWindKph: { type: 'number', example: 22 },
            avgHumidity: { type: 'number', example: 65 },
            chanceOfRain: { type: 'number', example: 20 },
            uv: { type: 'number', example: 8 },
          },
        },
        AirQuality: {
          type: 'object',
          properties: {
            pm25: { type: 'number', example: 54 },
            pm10: { type: 'number', example: 88 },
            co: { type: 'number', example: 1.2 },
            no2: { type: 'number', example: 12 },
            o3: { type: 'number', example: 34 },
            so2: { type: 'number', example: 5 },
          },
        },
        Timezone: {
          type: 'object',
          properties: {
            zoneName: { type: 'string', example: 'Asia/Kolkata' },
            localTime: { type: 'string', example: '2026-05-27 19:30' },
            utcOffset: { type: 'string', example: '+05:30' },
          },
        },
        Maps: {
          type: 'object',
          properties: {
            googleMapsLink: {
              type: 'string',
              example: 'https://www.google.com/maps?q=19.07,72.87',
            },
          },
        },

        // ── Full record response ───────────────────────
        WeatherRecord: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '6835a1c2f4e8b90012345678' },
            location: { $ref: '#/components/schemas/LocationResponse' },
            dateRange: { $ref: '#/components/schemas/DateRange' },
            weather: { $ref: '#/components/schemas/WeatherData' },
            forecast: {
              type: 'array',
              items: { $ref: '#/components/schemas/ForecastDay' },
            },
            airQuality: { $ref: '#/components/schemas/AirQuality' },
            timezone: { $ref: '#/components/schemas/Timezone' },
            maps: { $ref: '#/components/schemas/Maps' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },

        // ── Pagination ─────────────────────────────────
        Pagination: {
          type: 'object',
          properties: {
            page: { type: 'integer', example: 1 },
            limit: { type: 'integer', example: 10 },
            total: { type: 'integer', example: 42 },
            totalPages: { type: 'integer', example: 5 },
          },
        },

        // ── Envelopes ──────────────────────────────────
        SuccessResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string' },
            data: {},
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Meaningful error message' },
            error: {
              type: 'object',
              properties: {
                status: { type: 'integer', example: 400 },
                message: { type: 'string' },
              },
            },
          },
        },
      },
    },

    // ────────────────────────────────────────────────────
    // PATH DEFINITIONS
    // ────────────────────────────────────────────────────
    paths: {
      // ── Health ────────────────────────────────────────
      '/health': {
        get: {
          tags: ['Health'],
          summary: 'Server health check',
          description: 'Returns server uptime and current timestamp.',
          responses: {
            200: {
              description: 'Server is healthy',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Weather Intelligence Platform is running.' },
                      data: {
                        type: 'object',
                        properties: {
                          uptime: { type: 'string', example: '120s' },
                          timestamp: { type: 'string', format: 'date-time' },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },

      // ── POST + GET /api/weather ───────────────────────
      '/api/weather': {
        post: {
          tags: ['Weather'],
          summary: 'Create a weather record',
          description:
            'Validates input, resolves the location, checks cache, fetches weather + AQI + forecast data from WeatherAPI, ' +
            'generates a Google Maps link, normalises the response, and stores the record in MongoDB.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/WeatherInput' },
                example: {
                  location: 'Mumbai',
                  startDate: '2026-05-27',
                  endDate: '2026-05-29',
                },
              },
            },
          },
          responses: {
            201: {
              description: 'Weather record created successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Weather record created successfully.' },
                      fromCache: { type: 'boolean', example: false },
                      data: { $ref: '#/components/schemas/WeatherRecord' },
                    },
                  },
                },
              },
            },
            400: {
              description: 'Validation error',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' },
                  example: {
                    success: false,
                    message: 'Validation failed.',
                    error: { status: 400, message: 'Location must not be empty.' },
                  },
                },
              },
            },
            404: {
              description: 'Location not found',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' },
                },
              },
            },
            502: {
              description: 'External API failure',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' },
                },
              },
            },
          },
        },
        get: {
          tags: ['Weather'],
          summary: 'Get all weather records',
          description: 'Returns paginated weather records with optional filtering by city, AQI, and temperature.',
          parameters: [
            {
              name: 'page',
              in: 'query',
              schema: { type: 'integer', default: 1, minimum: 1 },
              description: 'Page number',
            },
            {
              name: 'limit',
              in: 'query',
              schema: { type: 'integer', default: 10, minimum: 1, maximum: 100 },
              description: 'Results per page',
            },
            {
              name: 'city',
              in: 'query',
              schema: { type: 'string' },
              description: 'Case-insensitive substring match on resolved location',
              example: 'Mumbai',
            },
            {
              name: 'aqi_gt',
              in: 'query',
              schema: { type: 'number' },
              description: 'Filter records where PM2.5 > value',
              example: 100,
            },
            {
              name: 'temp_gt',
              in: 'query',
              schema: { type: 'number' },
              description: 'Filter records where temperature °C > value',
              example: 30,
            },
          ],
          responses: {
            200: {
              description: 'Paginated list of weather records',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Weather records retrieved successfully.' },
                      pagination: { $ref: '#/components/schemas/Pagination' },
                      data: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/WeatherRecord' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },

      // ── /api/weather/:id ──────────────────────────────
      '/api/weather/{id}': {
        get: {
          tags: ['Weather'],
          summary: 'Get a weather record by ID',
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string' },
              description: 'MongoDB ObjectId of the weather record',
            },
          ],
          responses: {
            200: {
              description: 'Weather record found',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Weather record retrieved successfully.' },
                      data: { $ref: '#/components/schemas/WeatherRecord' },
                    },
                  },
                },
              },
            },
            400: {
              description: 'Invalid ID format',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
            },
            404: {
              description: 'Record not found',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
            },
          },
        },
        put: {
          tags: ['Weather'],
          summary: 'Update a weather record',
          description:
            'Updates an existing record. If location or dates change, fresh data is automatically re-fetched from the external API.',
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string' },
              description: 'MongoDB ObjectId of the weather record',
            },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/WeatherInput' },
              },
            },
          },
          responses: {
            200: {
              description: 'Weather record updated',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Weather record updated successfully.' },
                      data: { $ref: '#/components/schemas/WeatherRecord' },
                    },
                  },
                },
              },
            },
            400: { description: 'Validation error', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
            404: { description: 'Record not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
            502: { description: 'External API failure', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          },
        },
        delete: {
          tags: ['Weather'],
          summary: 'Delete a weather record',
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string' },
              description: 'MongoDB ObjectId of the weather record',
            },
          ],
          responses: {
            200: {
              description: 'Weather record deleted',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Weather record deleted successfully.' },
                      data: {
                        type: 'object',
                        properties: { id: { type: 'string' } },
                      },
                    },
                  },
                },
              },
            },
            400: { description: 'Invalid ID', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
            404: { description: 'Record not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          },
        },
      },

      // ── Export endpoints ──────────────────────────────
      '/api/export/json': {
        get: {
          tags: ['Export'],
          summary: 'Export all records as JSON',
          description: 'Downloads all weather records as a pretty-formatted JSON file.',
          responses: {
            200: {
              description: 'JSON file download',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      exportedAt: { type: 'string', format: 'date-time' },
                      totalRecords: { type: 'integer' },
                      records: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/WeatherRecord' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/export/csv': {
        get: {
          tags: ['Export'],
          summary: 'Export all records as CSV',
          description: 'Downloads all weather records as a professionally formatted CSV file.',
          responses: {
            200: {
              description: 'CSV file download',
              content: { 'text/csv': { schema: { type: 'string' } } },
            },
          },
        },
      },
      '/api/export/markdown': {
        get: {
          tags: ['Export'],
          summary: 'Export all records as Markdown',
          description: 'Downloads all weather records as a professional Markdown report.',
          responses: {
            200: {
              description: 'Markdown file download',
              content: { 'text/markdown': { schema: { type: 'string' } } },
            },
          },
        },
      },
    },
  },
  apis: [], // We define everything inline above — no JSDoc annotation scanning needed
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
