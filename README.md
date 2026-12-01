<div align="center">

# 🌦️ Mausam — Full-Stack Weather Application

**A modern, full-stack weather platform powered by a Node.js + Express REST API and a React + Vite frontend.**

[![Node.js](https://img.shields.io/badge/Node.js-Compulsory_Runtime-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.x-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)

[Architecture](#-architecture) • [Quick Start](#-quick-start) • [API Reference](#-api-endpoints) • [Tech Stack](#-tech-stack) • [Project Structure](#-project-structure) • [Roadmap](#-build-order--roadmap)

</div>

---

## ✨ Highlights

- 🔒 **Zero Exposed Secrets** — The frontend never calls external weather providers directly; all requests flow through the Node.js backend.
- ⚡ **Built-in Caching** — In-memory response caching (`node-cache`) cuts redundant upstream API calls.
- 🛡️ **Production-Ready Middleware** — Pre-configured with `helmet` security headers, `express-rate-limit`, and origin-restricted `cors`.
- 📍 **Flexible Location Lookup** — Query weather by city name, autocomplete search, or browser geolocation (`lat` / `lon`).

---

## 🏛️ Architecture

```mermaid
flowchart LR
    A["🌐 Browser<br/>(React + Vite)"] -->|"GET /api/weather/*<br/>JSON"| B["⚙️ Node.js + Express API<br/>(Backend Proxy, Cache & Auth)"]
    B -->|"HTTPS Request<br/>(Hidden API Keys)"| C["☁️ External Weather API<br/>(Open-Meteo / OpenWeatherMap / SerpApi)"]
    C -->|"Raw JSON"| B
    B -->|"Normalized JSON<br/>+ CORS Headers"| A
```

- **Backend-for-Frontend (BFF) pattern:** Node.js hides API keys, caches responses, and normalizes data into a clean contract.
- **CORS enabled:** Configured via `FRONTEND_URL` so the frontend can communicate cleanly across origins.

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v18+ recommended) & **npm**

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file from `.env.example`:

```env
SERPAPI_KEY=your_key_here
FRONTEND_URL=http://localhost:5173
PORT=3000
```

Start the API server:

```bash
# Development (with nodemon auto-reload)
npm run dev

# Production
npm start
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173` and will communicate with the backend at `http://localhost:3000/api`.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/weather?city=Mumbai` | Combined current, daily, and hourly weather |
| `GET` | `/api/weather/current?city=Mumbai` | Current weather by city name |
| `GET` | `/api/weather/current?lat=19.07&lon=72.87` | Current weather by coordinates |
| `GET` | `/api/weather/forecast?city=Mumbai&days=5` | Multi-day forecast |
| `GET` | `/api/weather/hourly?lat=19.07&lon=72.87` | Hourly forecast data |
| `GET` | `/api/search?q=Mum` | City autocomplete / geocoding |
| `GET` | `/api/health` | Service health check (`{ "status": "ok" }`) |

---

## 🧰 Tech Stack

### Backend (Node.js — Compulsory Runtime)

| Tool | Purpose |
| :--- | :--- |
| **Node.js** | JavaScript runtime (required) |
| **Express** | Web framework and REST routing |
| **cors** | Cross-origin resource sharing for the frontend |
| **dotenv** | Environment variables & API keys in `.env` |
| **axios** | HTTP client for external weather APIs |
| **node-cache** | In-memory response caching (5–10 min TTL) |
| **express-rate-limit** | Request throttling to prevent abuse |
| **helmet** | HTTP security headers |
| **nodemon** | Auto-restart during development |
| **Jest + Supertest** *(optional)* | Automated endpoint testing |

### Frontend

- **Implemented:** **React 18** + **Vite 5** (`fetch` API, modular components, custom weather icons)
- **Simple alternative:** Plain HTML5 + CSS3 + vanilla JavaScript (`fetch`)
- **Recommended enhancements:** Tailwind CSS, Chart.js or Recharts for forecast graphs, and Browser Geolocation API ("Use my location")

### Languages Used

| Language | Layer | Purpose |
| :--- | :--- | :--- |
| **JavaScript (Node.js)** | Backend *(compulsory)* | Server, routing, API calls, caching |
| **JavaScript (ES6+)** | Frontend | UI logic, `fetch` calls to backend |
| **HTML5 / CSS3** | Frontend | Page structure, styling, responsive layout |
| **JSON** | Both | Data exchange format across all layers |
| **JSX** | Frontend (React) | Component markup inside JavaScript |
| **TypeScript** *(optional)* | Both | End-to-end type safety |
| **SQL** *(optional)* | Backend | Persistent favorite cities / history (SQLite or PostgreSQL) |
| **Bash / Shell** | Tooling | `npm` scripts and deployment |

### External Weather APIs

| Provider | API Key | Notes |
| :--- | :--- | :--- |
| **Open-Meteo** | No | Free, forecasts, hourly data, geocoding — best to start with |
| **OpenWeatherMap** | Yes | Popular, current weather, 5-day forecast, geocoding |
| **WeatherAPI.com** | Yes | Simple JSON, search/autocomplete, astronomy data |

> **Note:** Check each provider's current free-tier limits before committing.

---

## 📂 Project Structure

```text
Mausam/
├── backend/
│   ├── routes/
│   │   └── weather.js         # Express API route handlers
│   ├── services/
│   │   └── weather.js         # External weather API calls & normalization
│   ├── .env.example           # Environment variable template
│   ├── package.json
│   └── server.js              # Express app entry point
├── frontend/
│   ├── src/
│   │   ├── api.js             # Backend API fetch helpers
│   │   ├── App.jsx            # Main application UI
│   │   ├── icons.jsx          # Weather condition icons
│   │   ├── index.css          # Styles
│   │   └── main.jsx           # React entry point
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── weather-app-overview.pdf   # Architecture & specification reference
└── README.md
```

---

## 💻 Starter Snippets

<details>
<summary><strong>Starter Backend Code (Node.js + Open-Meteo)</strong></summary>

```javascript
// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const NodeCache = require('node-cache');

const app = express();
const cache = new NodeCache({ stdTTL: 600 }); // 10 min

app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json());

async function geocode(city) {
  const { data } = await axios.get(
    'https://geocoding-api.open-meteo.com/v1/search',
    { params: { name: city, count: 1 } }
  );
  if (!data.results?.length) throw new Error('City not found');
  const { latitude, longitude, name, country } = data.results[0];
  return { lat: latitude, lon: longitude, name, country };
}

app.get('/api/weather/current', async (req, res) => {
  try {
    let { city, lat, lon } = req.query;
    let place = { name: city };
    if (city) ({ lat, lon, ...place } = await geocode(city));
    if (!lat || !lon) {
      return res.status(400).json({ error: 'Provide city or lat/lon' });
    }

    const key = `current:${lat}:${lon}`;
    const cached = cache.get(key);
    if (cached) return res.json(cached);

    const { data } = await axios.get(
      'https://api.open-meteo.com/v1/forecast',
      {
        params: {
          latitude: lat,
          longitude: lon,
          current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code',
        },
      }
    );

    const result = { location: place, current: data.current };
    cache.set(key, result);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/health', (_, res) => res.json({ status: 'ok' }));

app.listen(process.env.PORT || 3000, () => console.log('API running'));
```

</details>

<details>
<summary><strong>Frontend API Call (JavaScript)</strong></summary>

```javascript
const API = 'http://localhost:3000/api';

async function getWeather(city) {
  const res = await fetch(
    `${API}/weather/current?city=${encodeURIComponent(city)}`
  );
  if (!res.ok) throw new Error((await res.json()).error);
  return res.json();
}
```

</details>

---

## 🗺️ Build Order & Roadmap

1. Set up the Express server with the `/api/health` endpoint.
2. Add geocoding and the current-weather endpoint.
3. Add forecast and search endpoints.
4. Add caching, rate limiting, and error handling.
5. Build the frontend UI (search, current card, forecast list).
6. Add geolocation, `°C` / `°F` toggle, and charts.
7. **Deploy:** Backend on **Render** or **Railway**, frontend on **Vercel** or **Netlify** — set `FRONTEND_URL` so CORS only allows your production domain.

### Optional Extras

- [ ] Saved favorite cities (SQLite or PostgreSQL)
- [ ] Weather alerts and air quality data
- [ ] Dark mode and PWA support
- [ ] Docker for easy deployment
