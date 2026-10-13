import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import svelte from '@astrojs/svelte';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://example.invalid',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [
    svelte(),
    sitemap({
      serialize(item) {
        const url = new URL(item.url);
        url.pathname = url.pathname.replace(/\.html$/, '').replace(/\/+$/, '') || '/';
        item.url = url.href;
        return item;
      },
    }),
  ],
  vite: { plugins: [tailwindcss()] },
});
