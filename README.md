# Weather Intelligence Backend Platform

Submitted by: Shantanu Agnihotri

## About PM Accelerator

This project was built as part of a backend engineering assessment for PM Accelerator. PM Accelerator is a product management and AI-focused accelerator that helps participants build practical technology products with mentorship from experienced industry professionals.

## Project Overview

Weather Intelligence Backend Platform is a backend-only REST API that allows users to fetch, store, manage, and export weather intelligence data for a given location.

The platform accepts location input (city, postal code, landmark, or coordinates), enriches the data using external services, stores records in MongoDB, and exposes production-style CRUD APIs with filtering, pagination, caching, and export functionality.

This project was designed with clean backend architecture and production-oriented engineering practices in mind.

---

## Features

- Full CRUD operations for weather records
- Weather lookup using WeatherAPI
- Air quality data integration
- Timezone enrichment
- Google Maps link generation
- Request validation using Joi
- Filtering by city, temperature, and AQI
- Pagination support
- In-memory caching using node-cache
- Centralized error handling
- Security middleware using Helmet
- Rate limiting using express-rate-limit
- Request logging using Morgan
- Interactive Swagger API documentation
- Data export in CSV, JSON, and Markdown formats
- Thunder Client collection for easy API testing

---

## Tech Stack

### Backend
- Node.js
- Express.js

### Database
- MongoDB Atlas
- Mongoose

### Validation & Middleware
- Joi
- Helmet
- Morgan
- express-rate-limit
- dotenv

### Utilities
- Axios
- node-cache

### Documentation
- Swagger UI
- swagger-jsdoc

---

## Project Architecture

The project follows a layered backend architecture:

```text
Request
→ Route
→ Validation
→ Controller
→ Service
→ Database / External API
→ Response
```

This keeps business logic separated from routing and improves maintainability.

---

## Folder Structure

```text
weather-intelligence-backend-platform/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── validators/
│   ├── app.js
│   └── server.js
├── .env.example
├── package.json
├── thunder-collection.json
└── README.md
```

---

## Setup Instructions

### Prerequisites

Install:
- Node.js (v18+ recommended)
- MongoDB Atlas account
- WeatherAPI account

---

### Installation

Clone the repository:

```bash
git clone https://github.com/agnishantanu/weather-intelligence-backend-platform.git
cd weather-intelligence-backend-platform
```

Install dependencies:

```bash
npm install
```

Create environment file:

```bash
cp .env.example .env
```

Update `.env`:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
WEATHER_API_KEY=your_weatherapi_key
CACHE_TTL=600
```

Run the server:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

---

## API Endpoints

### Health Check

```http
GET /health
```

### Weather APIs

Create weather record:

```http
POST /api/weather
```

Get all records:

```http
GET /api/weather
```

Get single record:

```http
GET /api/weather/:id
```

Update record:

```http
PUT /api/weather/:id
```

Delete record:

```http
DELETE /api/weather/:id
```

---

## Example Request

```json
{
  "location": "Mumbai, India",
  "startDate": "2026-05-27",
  "endDate": "2026-05-29"
}
```

---

## Filtering and Pagination

Get records from Mumbai:

```http
GET /api/weather?city=Mumbai
```

Get records where temperature > 30°C:

```http
GET /api/weather?temp_gt=30
```

Get records where AQI > 100:

```http
GET /api/weather?aqi_gt=100
```

Pagination:

```http
GET /api/weather?page=1&limit=10
```

Combined example:

```http
GET /api/weather?city=Delhi&temp_gt=30&page=1&limit=5
```

---

## Export Endpoints

Export all stored records in different formats.

JSON:

```http
GET /api/export/json
```

CSV:

```http
GET /api/export/csv
```

Markdown:

```http
GET /api/export/markdown
```

---

## Swagger Documentation

Interactive API documentation:

```text
http://localhost:3000/api-docs
```

Swagger can be used to test endpoints directly from the browser.

---

## Thunder Client Collection

A ready-to-use Thunder Client collection is included:

```text
thunder-collection.json
```

Import this into Thunder Client in VS Code for quick API testing.

---

## Docker Setup

Build and run the entire stack with Docker Compose:

```bash
docker-compose up --build
```

This starts both the backend and MongoDB services.

Stop the stack:

```bash
docker-compose down
```

The backend runs on `http://localhost:3000` and MongoDB on `mongodb://localhost:27017`.

---

## Testing

Run the automated test suite:

```bash
npm test
```

Watch mode (re-run tests on file changes):

```bash
npm run test:watch
```

Generate coverage report:

```bash
npm run test:coverage
```

Test coverage includes:
- Health endpoint functionality
- Metrics endpoint validation
- Weather API CRUD operations
- Filtering and pagination
- Error handling

---

## Metrics Endpoint

Get application metrics:

```http
GET /metrics
```

Response includes cache statistics, process uptime, and memory usage.

---

## Enhanced Health Endpoint

Get detailed health status:

```http
GET /health
```

Response now includes:
- Application uptime
- Environment (development/production)
- Database connection status
- Cache status
- Memory usage (RSS, heap, etc.)

---

## Response Format

Successful responses:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Error responses:

```json
{
  "success": false,
  "message": "Meaningful error message",
  "error": {}
}
```

---

## Design Decisions

- WeatherAPI is used as the single external weather provider
- Google Maps links are generated without requiring Google Maps API credentials
- node-cache is used for fast in-memory caching
- MongoDB Atlas is used for cloud persistence
- Backend-only implementation to align with backend engineering assessment focus
- Layered architecture used for cleaner separation of concerns

---

## Future Improvements

Potential future enhancements:
- JWT authentication
- Redis distributed caching
- Historical weather support
- Webhook alerts for extreme weather conditions
- API versioning
- GraphQL endpoint

---

## License

MIT