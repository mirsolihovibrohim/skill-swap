import ApiError from '../utils/ApiError.js';

// Маленький кэш: одинаковые запросы не бьют по внешним API чаще, чем раз в N минут
const cache = new Map();
async function cached(key, ttlMs, fn) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.time < ttlMs) return hit.value;
  const value = await fn();
  cache.set(key, { value, time: Date.now() });
  return value;
}

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// Коды погоды WMO, которые отдаёт Open-Meteo: [ru, uz, en]
const W = {
  clear: ['☀️ ясно', '☀️ ochiq', '☀️ clear'], partly: ['🌤 малооблачно', '🌤 biroz bulutli', '🌤 partly cloudy'],
  cloudy: ['☁️ пасмурно', '☁️ bulutli', '☁️ overcast'], fog: ['🌫 туман', '🌫 tuman', '🌫 fog'],
  drizzle: ['🌦 морось', '🌦 mayda yomg\'ir', '🌦 drizzle'], rain: ['🌧 дождь', '🌧 yomg\'ir', '🌧 rain'],
  snow: ['❄️ снег', '❄️ qor', '❄️ snow'], shower: ['🌧 ливень', '🌧 jala', '🌧 showers'],
  snowfall: ['🌨 снегопад', '🌨 qor yog\'ishi', '🌨 snowfall'], storm: ['⛈ гроза', '⛈ momaqaldiroq', '⛈ thunderstorm'],
};
function describe(code, lang = 'ru') {
  const i = { ru: 0, uz: 1, en: 2 }[lang] ?? 0;
  let k = null;
  if (code === 0) k = 'clear';
  else if (code <= 2) k = 'partly';
  else if (code === 3) k = 'cloudy';
  else if (code === 45 || code === 48) k = 'fog';
  else if (code >= 51 && code <= 57) k = 'drizzle';
  else if (code >= 61 && code <= 67) k = 'rain';
  else if (code >= 71 && code <= 77) k = 'snow';
  else if (code >= 80 && code <= 82) k = 'shower';
  else if (code === 85 || code === 86) k = 'snowfall';
  else if (code >= 95) k = 'storm';
  return k ? W[k][i] : '🌡';
}

export async function getWeather(city = 'Tashkent', lang = 'ru') {
  const name = String(city).trim().slice(0, 60) || 'Tashkent';

  return cached(`weather:${lang}:${name.toLowerCase()}`, 10 * 60 * 1000, async () => {
    try {
      // 1. Название города → координаты
      const geo = await getJson(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=${lang}`
      );
      const place = geo.results?.[0];
      if (!place) throw new ApiError(404, 'Город не найден. Попробуй написать название иначе');

      // 2. Координаты → погода
      const w = await getJson(
        `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
          '&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code' +
          '&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code' +
          '&timezone=auto&forecast_days=3'
      );

      return {
        place: place.name,
        country: place.country || '',
        temp: Math.round(w.current.temperature_2m),
        feels: Math.round(w.current.apparent_temperature),
        humidity: w.current.relative_humidity_2m,
        wind: Math.round(w.current.wind_speed_10m),
        desc: describe(w.current.weather_code, lang),
        days: w.daily.time.map((date, i) => ({
          date,
          min: Math.round(w.daily.temperature_2m_min[i]),
          max: Math.round(w.daily.temperature_2m_max[i]),
          rain: w.daily.precipitation_probability_max[i],
          desc: describe(w.daily.weather_code[i], lang),
        })),
      };
    } catch (err) {
      if (err instanceof ApiError) throw err;
      console.error('Погода: ошибка запроса:', err.message);
      throw new ApiError(502, 'Не удалось получить погоду, попробуй позже');
    }
  });
}

export async function getUsdRate() {
  return cached('usd', 30 * 60 * 1000, async () => {
    try {
      const data = await getJson('https://cbu.uz/ru/arkhiv-kursov-valyut/json/USD/');
      const item = Array.isArray(data) ? data.find((x) => x.Ccy === 'USD') : null;
      if (!item) throw new Error('USD не найден в ответе');
      return { rate: Number(item.Rate), diff: Number(item.Diff), date: item.Date };
    } catch (err) {
      console.error('Курс: ошибка запроса:', err.message);
      throw new ApiError(502, 'Не удалось получить курс, попробуй позже');
    }
  });
}