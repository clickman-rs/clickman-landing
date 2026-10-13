import type { APIRoute } from 'astro';
import { indexable } from '../config';
export const GET: APIRoute = ({ site }) =>
  new Response(
    `User-agent: *\n${indexable ? 'Allow: /' : 'Disallow: /'}\nSitemap: ${new URL('/sitemap-index.xml', site)}\n`,
  );
