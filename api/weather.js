const OPEN_METEO_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=40.8894&longitude=-111.8808&current=temperature_2m,weather_code&temperature_unit=fahrenheit&timezone=America/Denver';

const NWS_HOURLY_URL =
  'https://api.weather.gov/gridpoints/SLC/101,181/forecast/hourly';

const FETCH_TIMEOUT_MS = 4000;

function codeToLabel(code) {
  if (code === 0) return 'Clear';
  if (code === 1) return 'Mostly Clear';
  if (code === 2) return 'Partly Cloudy';
  if (code === 3) return 'Cloudy';
  if (code === 45 || code === 48) return 'Fog';
  if (code >= 51 && code <= 57) return 'Drizzle';
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'Rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'Snow';
  if (code === 95 || code === 96 || code === 99) return 'Thunderstorm';
  return '';
}

function normalizeNwsLabel(shortForecast) {
  if (typeof shortForecast !== 'string') return '';
  return shortForecast.split(/\s+then\s+/i)[0].trim();
}

export async function fetchFromOpenMeteo() {
  const res = await fetch(OPEN_METEO_URL, {
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
  const data = await res.json();
  const temp = data?.current?.temperature_2m;
  if (typeof temp !== 'number' || Number.isNaN(temp)) {
    throw new Error('Open-Meteo missing temperature');
  }
  return {
    temp: Math.round(temp),
    label: codeToLabel(data.current.weather_code),
  };
}

export async function fetchFromNws() {
  const res = await fetch(NWS_HOURLY_URL, {
    headers: {
      'User-Agent': 'nathanalspaugh.com-weather',
      Accept: 'application/geo+json',
    },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`NWS HTTP ${res.status}`);
  const data = await res.json();
  const period = data?.properties?.periods?.[0];
  if (typeof period?.temperature !== 'number' || Number.isNaN(period.temperature)) {
    throw new Error('NWS missing temperature');
  }
  return {
    temp: Math.round(period.temperature),
    label: normalizeNwsLabel(period.shortForecast),
  };
}

export async function fetchBountifulWeather() {
  try {
    return await fetchFromOpenMeteo();
  } catch {
    return await fetchFromNws();
  }
}

export default async function handler(req, res) {
  if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.setHeader('Allow', 'GET, HEAD');
    res.end();
    return;
  }

  try {
    const weather = await fetchBountifulWeather();
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=3600');
    res.end(JSON.stringify(weather));
  } catch {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify({ error: 'Weather unavailable' }));
  }
}
