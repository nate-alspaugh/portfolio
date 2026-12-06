import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import scootchNotes from 'scootch/vite';
import weatherHandler from './api/weather.js';

function weatherDevPlugin() {
  const middleware = (req, res, next) => {
    const pathname = req.url?.split('?')[0];
    if (pathname !== '/api/weather') return next();
    weatherHandler(req, res);
  };
  return {
    name: 'portfolio-weather-dev',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}

const enableScootch = process.env.SCOOTCH === '1';

export default defineConfig({
  site: 'https://nathanalspaugh.com',
  trailingSlash: 'never',
  integrations: [sitemap(), react()],
  vite: {
    plugins: [weatherDevPlugin(), ...(enableScootch ? [scootchNotes()] : [])],
  },
});
