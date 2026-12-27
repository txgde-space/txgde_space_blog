import { writeFile } from 'node:fs/promises';

// Use the pages Astro actually emitted, including custom routes and legacy links.
export function seoFiles(site) {
  return {
    name: 'astro-craft-seo',
    hooks: {
      'astro:build:done': async ({ pages, dir }) => {
        const urls = new Set();
        for (const { pathname } of pages) {
          const path = pathname.replace(/^\/+|\/+$/g, '');
          if (/^(404|500)(\.html)?$/.test(path) || /\.(xml|txt|json)$/.test(path)) continue;
          urls.add(new URL(path ? '/' + path + '/' : '/', site).href);
        }
        const rows = [...urls].sort().map(url =>
          '  <url><loc>' + url.replaceAll('&', '&amp;') + '</loc></url>'
        );
        const xml = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...rows, '</urlset>', '',
        ].join('\n');
        await writeFile(new URL('sitemap.xml', dir), xml);
        await writeFile(new URL('robots.txt', dir),
          'User-agent: *\nAllow: /\nSitemap: ' + new URL('/sitemap.xml', site).href + '\n');
      },
    },
  };
}
