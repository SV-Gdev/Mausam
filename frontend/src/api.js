const API = import.meta.env.VITE_API_URL || '/api';
async function req(path, params) {
  const res = await fetch(`${API}${path}?${new URLSearchParams(params)}`);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'Request failed');
  return body;
}
export const getWeather = q => req('/weather', { q });
export const getWeatherByCoords = (lat, lon) => req('/weather', { lat, lon });
export const searchCities = q => req('/search', { q });
