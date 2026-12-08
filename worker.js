import { fetchBountifulWeather } from './api/weather.js';

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
};

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname !== '/api/weather') {
      return env.ASSETS.fetch(request);
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response(null, {
        status: 405,
        headers: { Allow: 'GET, HEAD' },
      });
    }

    const cache = caches.default;
    const cacheKey = new Request(new URL('/api/weather', url.origin), {
      method: 'GET',
    });

    const cached = await cache.match(cacheKey);
    if (cached) {
      return request.method === 'HEAD'
        ? new Response(null, { status: cached.status, headers: cached.headers })
        : cached;
    }

    try {
      const weather = await fetchBountifulWeather();
      const response = new Response(JSON.stringify(weather), {
        status: 200,
        headers: {
          ...JSON_HEADERS,
          'Cache-Control': 'public, max-age=300, s-maxage=900, stale-while-revalidate=3600',
        },
      });

      ctx.waitUntil(cache.put(cacheKey, response.clone()));

      return request.method === 'HEAD'
        ? new Response(null, { status: 200, headers: response.headers })
        : response;
    } catch {
      return new Response(JSON.stringify({ error: 'Weather unavailable' }), {
        status: 502,
        headers: {
          ...JSON_HEADERS,
          'Cache-Control': 'no-store',
        },
      });
    }
  },
};
