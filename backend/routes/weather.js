const express = require('express');
const { getWeather, reverse, search } = require('../services/weather');

const router = express.Router();

const wrap = (fn) => async (req, res) => {
  try {
    res.json(await fn(req));
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message || 'Internal server error' });
  }
};

async function resolvePlace(query) {
  const place = String(query.q || query.city || '').trim();
  if (place) return place;

  const { lat, lon } = query;
  if (lat !== undefined && lon !== undefined && lat !== '' && lon !== '') {
    return reverse(lat, lon);
  }
  throw Object.assign(new Error('Provide city/q or lat/lon'), { status: 400 });
}

router.get('/weather', wrap(async (req) => getWeather(await resolvePlace(req.query))));

router.get('/weather/current', wrap(async (req) => {
  const data = await getWeather(await resolvePlace(req.query));
  return { location: data.location, updated: data.updated, current: data.current };
}));

router.get('/weather/forecast', wrap(async (req) => {
  const data = await getWeather(await resolvePlace(req.query));
  const days = parseInt(req.query.days, 10);
  const daily = Number.isFinite(days) && days > 0 ? data.daily.slice(0, days) : data.daily;
  return { location: data.location, updated: data.updated, daily };
}));

router.get('/weather/hourly', wrap(async (req) => {
  const data = await getWeather(await resolvePlace(req.query));
  return { location: data.location, updated: data.updated, hourly: data.hourly };
}));

router.get('/search', wrap(({ query }) => {
  const q = String(query.q || '').trim();
  return q.length < 2 ? [] : search(q);
}));

router.get('/health', (_, res) => res.json({ status: 'ok' }));

module.exports = router;
