const axios = require('axios');
const NodeCache = require('node-cache');

// 15 min TTL: each cache miss uses one SerpApi search credit
const cache = new NodeCache({ stdTTL: 900 });

const num = (s) => {
  const m = String(s ?? '').match(/-?\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : null;
};

const fail = (status, message) => Object.assign(new Error(message), { status });

async function getWeather(place) {
  const query = String(place || '').trim();
  if (!query) throw fail(400, 'Provide city/q or lat/lon');

  const key = `weather:${query.toLowerCase()}`;
  if (cache.has(key)) return cache.get(key);

  const apiKey = process.env.SERPAPI_KEY;
  if (!apiKey || apiKey === 'your_key_here') {
    throw fail(500, 'SERPAPI_KEY is not configured. Add your SerpApi key to backend/.env');
  }

  let data;
  try {
    ({ data } = await axios.get('https://serpapi.com/search.json', {
      params: {
        engine: 'google',
        google_domain: 'google.com',
        q: `weather ${query}`,
        hl: 'en',
        api_key: apiKey,
      },
      timeout: 10000,
    }));
  } catch (err) {
    const status = err.response?.status || 502;
    const msg = err.response?.data?.error || err.message || 'SerpApi request failed';
    throw fail(status, msg);
  }

  if (data?.error) throw fail(502, data.error);

  const a = data?.answer_box;
  if (!a || a.type !== 'weather_result') throw fail(404, 'City not found');

  // Always send Celsius and km/h; the frontend handles °C/°F and mph conversion
  const isF = /^f/i.test(a.unit || '');
  const c = (v) => {
    const n = num(v);
    return n == null ? null : Math.round((isF ? (n - 32) * 5 / 9 : n) * 10) / 10;
  };
  const kmh = (s) => {
    const n = num(s);
    return n == null ? null : Math.round(/mph/i.test(s) ? n * 1.609 : n);
  };

  const out = {
    location: a.location || query,
    updated: a.date,
    current: {
      temp: c(a.temperature),
      condition: a.weather,
      humidity: num(a.humidity),
      wind: kmh(a.wind),
      precip: num(a.precipitation),
    },
    daily: (a.forecast || []).map((d) => ({
      day: d.day,
      condition: d.weather,
      high: c(d.temperature?.high),
      low: c(d.temperature?.low),
    })),
    hourly: (a.hourly_forecast || []).map((h) => ({
      time: h.time,
      condition: h.weather || null,
      temp: c(h.temperature),
      precip: num(h.precipitation),
      humidity: num(h.humidity),
      wind: kmh(h.wind),
    })),
  };

  cache.set(key, out);
  return out;
}

async function reverse(lat, lon) {
  const la = Number(lat);
  const lo = Number(lon);
  if (!Number.isFinite(la) || !Number.isFinite(lo)) {
    throw fail(400, 'Invalid lat/lon coordinates');
  }

  const key = `rev:${la.toFixed(3)}:${lo.toFixed(3)}`;
  if (cache.has(key)) return cache.get(key);

  const { data } = await axios.get('https://nominatim.openstreetmap.org/reverse', {
    params: { format: 'jsonv2', lat: la, lon: lo, zoom: 10 },
    headers: { 'User-Agent': 'weather-app-student-project' },
    timeout: 8000,
  });

  const ad = data.address || {};
  const name = ad.city || ad.town || ad.village || ad.municipality || ad.county || ad.state_district;
  if (!name) throw fail(404, 'Could not work out your location');

  const resolved = [name, ad.state || ad.country].filter(Boolean).join(', ');
  cache.set(key, resolved);
  return resolved;
}

async function search(q) {
  const query = String(q || '').trim();
  const key = `search:${query.toLowerCase()}`;
  if (cache.has(key)) return cache.get(key);

  const { data } = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
    params: { name: query, count: 5 },
    timeout: 8000,
  });

  const results = (data.results || []).map((r) => ({
    name: r.name,
    admin1: r.admin1,
    country: r.country,
  }));
  cache.set(key, results, 600);
  return results;
}

module.exports = { getWeather, reverse, search };
