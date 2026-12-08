// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  site: 'https://sarvagungyannodayatrust.org',
  adapter: cloudflare({ imageService: 'passthrough' }),
  session: false,
  redirects: {
    '/about/board-of-trustees': '/about/leadership',
  },
  vite: {
    plugins: [tailwindcss()],
  },
  server: { port: 4322 },
});
