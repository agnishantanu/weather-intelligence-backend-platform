# 🌤 Weather Intelligence Backend Platform

> A production-grade RESTful backend that fetches, enriches, caches, and manages weather intelligence data — built with Node.js, Express, and MongoDB Atlas.

[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Architecture](#-architecture)
- [Folder Structure](#-folder-structure)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Documentation](#-api-documentation)
- [Filtering & Pagination](#-filtering--pagination)
- [Export Endpoints](#-export-endpoints)
- [Swagger / OpenAPI Docs](#-swagger--openapi-docs)
- [Thunder Client Collection](#-thunder-client-collection)
- [Response Format](#-response-format)
- [Assumptions & Design Decisions](#-assumptions--design-decisions)
- [Future Improvements](#-future-improvements)

---

## 🔍 Overview

The **Weather Intelligence Backend Platform** accepts a location (city, ZIP code, landmark, or coordinates) with a date range, then:

1. **Resolves** the location via WeatherAPI geocoding
2. **Fetches** current weather, multi-day forecast, and air quality data
3. **Enriches** with timezone info and a Google Maps link
4. **Normalises** raw API data into a clean, consistent schema
5. **Caches** results in memory to avoid redundant external calls
6. **Persists** records in MongoDB Atlas
7. **Exposes** full CRUD with filtering, pagination, and data export

All behind a secure, validated, and rate-limited REST API.

---

## ✨ Features

| Category | Details |
|----------|---------|
| **CRUD** | Create, Read (single + list), Update, Delete weather records |
| **Smart Updates** | `PUT` auto-refetches from external API when location or dates change |
| **Filtering** | By city (substring), temperature threshold, AQI threshold |
| **Pagination** | Configurable `page` + `limit` with total/totalPages metadata |
| **Caching** | In-memory TTL cache (node-cache); identical requests skip external API |
| **Validation** | Joi schemas for body, query params, and route params |
| **Security** | Helmet (headers), express-rate-limit (IP throttling) |
| **Logging** | Morgan HTTP request logging |
| **Error Handling** | Centralised error handler with uniform JSON envelopes |
| **Air Quality** | PM2.5, PM10, CO, NO₂, O₃, SO₂ |
| **Forecast** | Multi-day forecast (up to 14 days) |
| **Timezone** | Zone name, local time, UTC offset |
| **Maps** | Auto-generated Google Maps link from coordinates |
| **Export** | Download all records as JSON, CSV, or Markdown |
| **API Docs** | Interactive Swagger UI at `/api-docs` |

---

## 🏗 Architecture

The project follows a **layered architecture** with strict separation of concerns:

```
Request → Route → Validator → Controller → Service → Model → Response
```

```mermaid
flowchart LR
    A[Client] --> B[Express Router]
    B --> C[Joi Validator]
    C --> D[Controller]
    D --> E[Weather Service]
    E --> F[Cache Service]
    E --> G[Geocoding Service]
    E --> H[WeatherAPI.com]
    D --> I[Mongoose Model]
    I --> J[(MongoDB Atlas)]
    D --> K[Response Formatter]
    K --> A
```

| Layer | Responsibility |
|-------|----------------|
| **Routes** | HTTP method + path → middleware chain wiring |
| **Validators** | Joi schemas — reject bad input before it reaches controllers |
| **Controllers** | Thin request handlers — delegate to services, format responses |
| **Services** | Business logic — orchestrate geocoding, API calls, caching |
| **Models** | Mongoose schemas — data shape + DB persistence |
| **Utils** | Pure functions — response formatting, maps link generation |
| **Middleware** | Cross-cutting concerns — security, rate-limit, error handling |

---

## 📁 Folder Structure

```
weather-intelligence-platform/
├── src/
│   ├── config/
│   │   ├── db.js                  # MongoDB Atlas connection
│   │   └── swagger.js             # OpenAPI 3.0 specification
│   ├── controllers/
│   │   └── weatherController.js   # CRUD request handlers
│   ├── middleware/
│   │   ├── errorHandler.js        # Centralised JSON error envelope
│   │   ├── notFound.js            # 404 catch-all
│   │   └── rateLimiter.js         # IP-based rate limiting
│   ├── models/
│   │   └── WeatherRecord.js       # Mongoose schema + virtuals
│   ├── routes/
│   │   ├── weatherRoutes.js       # CRUD routes
│   │   └── exportRoutes.js        # CSV / JSON / Markdown export
│   ├── services/
│   │   ├── cacheService.js        # node-cache wrapper (TTL-based)
│   │   ├── geocodingService.js    # Location resolution via WeatherAPI
│   │   └── weatherService.js      # Orchestrator: geocode → fetch → normalise → cache
│   ├── utils/
│   │   ├── formatter.js           # Raw → canonical JSON transformer
│   │   └── mapsGenerator.js       # Google Maps link builder
│   ├── validators/
│   │   └── weatherValidator.js    # Joi schemas + middleware factories
│   ├── app.js                     # Express app assembly
│   └── server.js                  # Entry point (dotenv, DB, listen)
├── .env.example                   # Environment variable template
├── .gitignore
├── package.json
├── thunder-collection.json        # Thunder Client API collection
└── README.md
```

---

## 🛠 Tech Stack

| Technology | Role |
|------------|------|
| **Node.js** | Runtime environment |
| **Express.js** | HTTP framework |
| **MongoDB Atlas** | Cloud database |
| **Mongoose** | ODM (Object Data Modeling) |
| **Axios** | HTTP client for external API calls |
| **Joi** | Request validation |
| **dotenv** | Environment configuration |
| **Helmet** | Security headers |
| **Morgan** | HTTP request logging |
| **express-rate-limit** | Abuse prevention |
| **node-cache** | In-memory caching |
| **swagger-ui-express** | Interactive API documentation UI |
| **swagger-jsdoc** | OpenAPI spec generation |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18 ([download](https://nodejs.org/))
- **MongoDB Atlas** cluster ([free tier signup](https://www.mongodb.com/cloud/atlas/register))
- **WeatherAPI.com** API key ([free signup](https://www.weatherapi.com/signup.aspx))

### Installation

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd weather-intelligence-platform

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env with your credentials (see below)

# 4. Start development server (auto-restart on changes)
npm run dev

# Or start production server
npm start
```

### Successful startup output

```
🌤  Weather Intelligence Platform
   Environment : development
   Listening   : http://localhost:3000
   Health      : http://localhost:3000/health
   API base    : http://localhost:3000/api/weather
   Exports     : http://localhost:3000/api/export/{json|csv|markdown}
   Swagger UI  : http://localhost:3000/api-docs
```

---

## 🔐 Environment Variables

Create a `.env` file in the project root (use `.env.example` as template):

```env
# Server
PORT=3000
NODE_ENV=development

# MongoDB Atlas
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/weather_intelligence?retryWrites=true&w=majority

# WeatherAPI.com
WEATHER_API_KEY=your_weatherapi_key_here
WEATHER_API_BASE_URL=https://api.weatherapi.com/v1

# Cache TTL (seconds) — default 600 = 10 minutes
CACHE_TTL=600
```

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | Server port (default: `3000`) |
| `NODE_ENV` | No | `development` or `production` |
| `MONGODB_URI` | **Yes** | MongoDB Atlas connection string |
| `WEATHER_API_KEY` | **Yes** | WeatherAPI.com API key |
| `WEATHER_API_BASE_URL` | No | WeatherAPI base URL (default provided) |
| `CACHE_TTL` | No | Cache time-to-live in seconds (default: `600`) |

---

## 📡 API Documentation

### Base URL

```
http://localhost:3000
```

### Health Check

```http
GET /health
```

**Response:**
```json
{
  "success": true,
  "message": "Weather Intelligence Platform is running.",
  "uptime": "120s",
  "timestamp": "2026-05-27T14:00:00.000Z"
}
```

---

### 1. Create Weather Record

```http
POST /api/weather
Content-Type: application/json
```

**Request Body:**
```json
{
  "location": "Mumbai",
  "startDate": "2026-05-27",
  "endDate": "2026-05-29"
}
```

**Supported `location` formats:**

| Format | Example |
|--------|---------|
| City name | `"Mumbai"`, `"New York"` |
| Postal / ZIP code | `"10001"`, `"400001"` |
| Landmark | `"Eiffel Tower"`, `"Taj Mahal"` |
| Coordinates | `"19.07,72.87"` |

**Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Weather record created successfully.",
  "fromCache": false,
  "data": {
    "id": "6835a1c2f4e8b90012345678",
    "location": {
      "input": "Mumbai",
      "resolved": "Mumbai, Maharashtra, India",
      "latitude": 19.07,
      "longitude": 72.87
    },
    "dateRange": {
      "startDate": "2026-05-27",
      "endDate": "2026-05-29"
    },
    "weather": {
      "temperatureC": 33,
      "feelsLikeC": 36,
      "condition": "Hazy",
      "humidity": 61,
      "windKph": 18,
      "pressureMb": 1008,
      "uv": 8,
      "visibilityKm": 6
    },
    "forecast": [
      {
        "date": "2026-05-27",
        "maxTempC": 35,
        "minTempC": 28,
        "avgTempC": 31,
        "condition": "Partly cloudy",
        "maxWindKph": 22,
        "avgHumidity": 65,
        "chanceOfRain": 20,
        "uv": 8
      }
    ],
    "airQuality": {
      "pm25": 54,
      "pm10": 88,
      "co": 1.2,
      "no2": 12,
      "o3": 34,
      "so2": 5
    },
    "timezone": {
      "zoneName": "Asia/Kolkata",
      "localTime": "2026-05-27 19:30",
      "utcOffset": "+05:30"
    },
    "maps": {
      "googleMapsLink": "https://www.google.com/maps?q=19.07,72.87"
    },
    "createdAt": "2026-05-27T14:00:00.000Z",
    "updatedAt": "2026-05-27T14:00:00.000Z"
  }
}
```

---

### 2. Get All Weather Records

```http
GET /api/weather
GET /api/weather?page=1&limit=10
```

**Response:** Paginated list with `pagination` metadata and `data` array.

---

### 3. Get Record by ID

```http
GET /api/weather/:id
```

---

### 4. Update Record

```http
PUT /api/weather/:id
Content-Type: application/json
```

**Body:** Same schema as Create. If `location` or dates change, fresh data is auto-fetched from the external API.

---

### 5. Delete Record

```http
DELETE /api/weather/:id
```

**Response:**
```json
{
  "success": true,
  "message": "Weather record deleted successfully.",
  "data": { "id": "6835a1c2f4e8b90012345678" }
}
```

---

## 🔎 Filtering & Pagination

All filters and pagination are available on `GET /api/weather`.

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `page` | integer | Page number (default: 1) | `?page=2` |
| `limit` | integer | Results per page (default: 10, max: 100) | `?limit=5` |
| `city` | string | Case-insensitive substring match on resolved location | `?city=Mumbai` |
| `aqi_gt` | number | Records where PM2.5 > value | `?aqi_gt=100` |
| `temp_gt` | number | Records where temperature °C > value | `?temp_gt=30` |

### Examples

```http
# Filter by city
GET /api/weather?city=Mumbai

# High temperature records
GET /api/weather?temp_gt=35

# Polluted areas
GET /api/weather?aqi_gt=100

# Combined filtering with pagination
GET /api/weather?city=Delhi&temp_gt=30&aqi_gt=50&page=1&limit=5
```

---

## 📤 Export Endpoints

Export all stored weather records in three formats:

| Endpoint | Format | Content-Type |
|----------|--------|-------------|
| `GET /api/export/json` | Pretty JSON | `application/json` |
| `GET /api/export/csv` | Tabular CSV | `text/csv` |
| `GET /api/export/markdown` | Report-style Markdown | `text/markdown` |

All export responses include `Content-Disposition` headers for file download.

### JSON Export

```http
GET /api/export/json
```

Returns a downloadable JSON file with all records and export metadata.

### CSV Export

```http
GET /api/export/csv
```

Columns: ID, Input Location, Resolved Location, Latitude, Longitude, Start Date, End Date, Temperature, Feels Like, Condition, Humidity, Wind, Pressure, UV, Visibility, PM2.5, PM10, CO, NO₂, O₃, SO₂, Timezone, Local Time, Google Maps Link, Created At, Updated At.

### Markdown Export

```http
GET /api/export/markdown
```

Generates a professional report with tables for each record — location, weather, forecast, air quality, and timezone data.

---

## 📖 Swagger / OpenAPI Docs

Interactive API documentation is available at:

```
http://localhost:3000/api-docs
```

The Swagger UI lets you:
- Browse all endpoints with schemas
- Try requests directly from the browser
- View request/response examples
- Explore filtering and pagination parameters

---

## ⚡ Thunder Client Collection

A pre-built **Thunder Client** collection is included at:

```
thunder-collection.json
```

**Import in VS Code:**
1. Install the [Thunder Client](https://marketplace.visualstudio.com/items?itemName=rangav.vscode-thunder-client) extension
2. Open Thunder Client → Collections → Import
3. Select `thunder-collection.json`

The collection includes **17 requests** organised in folders:
- **CRUD** — Create (city, ZIP, landmark, coords), Read, Update, Delete
- **Filtering & Pagination** — City, temperature, AQI, combo filters
- **Export** — JSON, CSV, Markdown
- **Health & Docs** — Health check

---

## 📐 Response Format

### Success Responses

All successful responses follow this envelope:

```json
{
  "success": true,
  "message": "Descriptive success message.",
  "data": { ... }
}
```

List endpoints also include:

```json
{
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "totalPages": 5
  }
}
```

### Error Responses

All errors return a consistent envelope:

```json
{
  "success": false,
  "message": "Meaningful error message.",
  "error": {
    "status": 400,
    "message": "Detailed error description."
  }
}
```

| Status | Scenario |
|--------|----------|
| `400` | Validation failure (bad dates, empty location, invalid ID) |
| `404` | Record or location not found |
| `429` | Rate limit exceeded |
| `502` | External API (WeatherAPI) failure |
| `500` | Unexpected server error |

---

## 💡 Assumptions & Design Decisions

1. **Single Weather Provider** — WeatherAPI.com is used exclusively for geocoding, weather, forecast, AQI, and timezone data. No multi-provider aggregation.

2. **Forecast Cap** — WeatherAPI free tier supports up to 14-day forecasts; ranges are clamped accordingly.

3. **Date Range Limit** — Capped at 30 days to prevent abuse and excessive API calls.

4. **Cache Strategy** — In-memory, per-process cache (node-cache). Key: `weather:<location>:<startDate>:<endDate>`. Not distributed — for multi-instance deployments, swap to Redis.

5. **Google Maps Links** — Generated from coordinates (`https://www.google.com/maps?q=LAT,LON`) without requiring a Google API key.

6. **Smart PUT** — Update endpoint only re-fetches external data when location or dates actually change. Otherwise, it performs a shallow update.

7. **Rate Limiting** — 100 requests per 15 minutes per IP (configurable via env). In-process only.

8. **MongoDB Atlas** — Expected as the database. Local MongoDB also works with the appropriate `MONGODB_URI`.

9. **No Frontend** — This is a backend-only project. Use Swagger UI, Thunder Client, Postman, or cURL to interact with the API.

10. **AQI Availability** — Air quality data depends on WeatherAPI coverage for the requested location. Fields may be `null` for unsupported regions.

---

## 🔮 Future Improvements

- [ ] **Authentication & Authorisation** — JWT-based auth with role-based access control
- [ ] **Redis Caching** — Distributed cache for horizontal scaling
- [ ] **Webhook Notifications** — Alert on extreme weather / AQI thresholds
- [ ] **Historical Data** — Integrate WeatherAPI history endpoint for past weather
- [ ] **Batch Operations** — Bulk create/delete endpoints
- [ ] **Automated Tests** — Jest / Supertest integration + CI pipeline
- [ ] **Docker** — Containerised deployment with docker-compose
- [ ] **API Versioning** — `/api/v1/weather` namespace for forward compatibility
- [ ] **Compression** — gzip middleware for reduced response sizes
- [ ] **Request Logging** — Persist logs to file/ELK for production observability

---

## 📄 License

MIT
