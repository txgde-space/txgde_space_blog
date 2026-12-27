import { readFile, writeFile } from 'node:fs/promises';
import { load } from 'cheerio';

// Derive the reader payload from the final page so Markdown, URLs and the
// license stay identical to a direct visit, without shipping the room twice.
export function readerFiles() {
  return {
    name: 'astro-craft-reader',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const home = load(await readFile(new URL('index.html', dir), 'utf8'));
        const books = JSON.parse(home('#books').text());
        for (const { url } of books) {
          const folder = new URL('.' + url, dir);
          if (!folder.href.startsWith(dir.href) || !folder.pathname.endsWith('/'))
            throw Error('Invalid article path: ' + url);
          const post = load(await readFile(new URL('index.html', folder), 'utf8'));
          const html = post('#static-page .reading .prose').first().prop('outerHTML');
          if (!html) throw Error('Missing article body: ' + url);
          const canonical = post('link[rel="canonical"]').attr('href') || url;
          await writeFile(new URL('reader.json', folder), JSON.stringify({ html, canonical }));
        }
      },
    },
  };
}
