import fs from 'node:fs';
import assert from 'node:assert/strict';
import { load } from 'cheerio';
import * as pagefind from '../dist/pagefind/pagefind.js';

import { runnerImport } from 'vite';
const { module: { default: theme } } = await runnerImport('./src/craft/theme.ts', { configFile: false });
const origin = new URL(theme.site.url).origin;
const counter = theme.analytics.vercount;
const read = (path) => fs.readFileSync(path, 'utf8');
const html = (path) => load(read('dist/' + path));
const legacy = JSON.parse(read('test/fixtures/legacy-posts.json'));
const files = fs.readdirSync('dist', { recursive: true }).filter((p) => p.endsWith('.html'));
const sitemap = load(read('dist/sitemap.xml'), { xml: true });
const locations = sitemap('url > loc').toArray().map((el) => sitemap(el).text());
const remaining = new Set(locations);
assert.equal(remaining.size, locations.length);
assert.ok(read('dist/robots.txt').includes('Sitemap: ' + origin + '/sitemap.xml'));
const expected = new Set();
const previews = [];
const resolve = (url) =>
  decodeURIComponent(url.pathname).slice(1) + (url.pathname.endsWith('/') ? 'index.html' : '');

for (const file of files) {
  const $ = html(file);
  const base = new URL('/' + file, origin);
  const canonical = new URL($('link[rel=canonical]').attr('href'));
  assert.equal(canonical.origin, origin);
  assert.equal($('h1').length, 1, file);
  const structured = $('script[type="application/ld+json"]').text();
  let graph;
  if (file === '404.html') {
    assert.equal($('meta[name=robots]').attr('content'), 'noindex');
    assert.equal(structured, '');
  } else {
    assert.ok(remaining.delete(canonical.href), file);
    graph = JSON.parse(structured)['@graph'];
    if (file === 'index.html') assert.equal(graph[0]['@type'], 'WebSite');
    else {
      const trail = graph.find((node) => node['@type'] === 'BreadcrumbList').itemListElement;
      assert.equal(trail.at(-1).item, canonical.href);
    }
    const cover = $('meta[property="og:image"]').attr('content');
    assert.equal($('meta[name="twitter:image"]').attr('content'), cover);
    if (cover && new URL(cover).origin === origin) assert.ok(fs.existsSync('dist/' + resolve(new URL(cover))));
  }
  assert.equal($('#world').length, 1, file);
  assert.equal($('#static-page').length, 1, file);
  assert.equal($('.mast, .footline').length, 0, file);
  if (file !== 'index.html') assert.ok($('#static-page').attr('data-destination'), file);
  assert.equal(resolve(canonical), file);
  const script = $('script[data-craft-analytics]');
  assert.equal(script.length, Number(counter || theme.analytics.scripts.length > 0));
  if (script.length) assert.equal(script.attr('data-origin'), origin);
  assert.equal(script.attr('data-counter') === 'vercount', counter);
  for (const key of ['site_pv', 'site_uv'])
    assert.equal($('#busuanzi_value_' + key).length, Number(counter && theme.enabled.includes('notice')), file);
  if ($('[data-pagefind-body]').length) {
    assert.equal($('#busuanzi_value_page_pv').length, Number(counter), file);
    expected.add(file);
    const post = graph.find((node) => node['@type'] === 'BlogPosting');
    assert.equal(post.mainEntityOfPage, canonical.href);
    assert.equal(post.headline, $('[data-pagefind-body] h1').text().trim());
    assert.equal(post.datePublished, $('[data-pagefind-body] time').first().attr('datetime'));
    assert.equal($('.reading .prose h1').length, 0);
    assert.ok($('.prose').text().trim().length || $('.prose img').length, file);
    assert.ok($('meta[name=description]').attr('content')?.trim());
    assert.equal($('.prose script').length, 0);
  }
  $('.entry h3 a').each((_, a) => previews.push(resolve(new URL($(a).attr('href'), base))));
  $('a[href],link[href],script[src],img[src],.cover span').each((_, node) => {
    const el = $(node);
    const value = el.attr('href') || el.attr('src') || el.attr('style')?.match(/url\(([^)]+)\)/)?.[1];
    if (!value) return;
    const url = new URL(value, base);
    if (url.origin !== origin) return;
    assert.ok(fs.existsSync('dist/' + resolve(url)), file + ' → ' + value);
    if (el.parents('.toc').length)
      assert.ok(
        $('[id]')
          .toArray()
          .some((n) => $(n).attr('id') === decodeURIComponent(url.hash.slice(1))),
        file + ' → ' + value,
      );
  });
}
assert.equal(remaining.size, 0, 'Unexpected pages in sitemap');
for (const { path, title } of legacy) {
  assert.ok(expected.has(path), path);
  const $ = html(path);
  assert.equal($('meta[property="og:title"]').attr('content'), title);
}
const home = html('index.html');
assert.equal(home('#world').length, 1);
assert.deepEqual(
  new Set(JSON.parse(home('#books').text()).map(({ url }) => resolve(new URL(url, origin)))),
  expected,
);
assert.ok(home('a[href="/posts/"]').length);
assert.equal(previews.length, expected.size);
assert.deepEqual(new Set(previews), expected);
const feed = load(read('dist/rss.xml'), { xml: true });
assert.deepEqual(
  new Set(
    feed('item link')
      .toArray()
      .map((l) => resolve(new URL(feed(l).text()))),
  ),
  expected,
);
for (const file of files) {
  const page = html(file);
  const post = page('.reading .prose').length > 0;
  const license = page('.reading .prose .post-license a[rel~=license]');
  assert.equal(license.length, Number(post && !!theme.license?.enable), file);
  if (license.length) {
    assert.equal(license.text(), theme.license.name);
    assert.equal(license.attr('href'), theme.license.url);
    const credit = license.closest('.post-license');
    assert.equal(credit.find('[rel=bookmark]').attr('href'), page('link[rel=canonical]').attr('href'));
    assert.equal(credit.find('dd').first().text().trim(), page('[data-pagefind-body] h1').text().trim());
    assert.equal(credit.find('time').first().text().trim().slice(0, 10), page('[data-pagefind-body] time').first().attr('datetime'));
  }
  assert.equal(page('script[data-footer-script]').length, theme.footer.scripts.length);
  assert.equal(page('.craft-footer script').length, 0);
}
const friends = html('friends/index.html');
assert.deepEqual(
  friends('.friend')
    .toArray()
    .map((el) => [friends(el).attr('href'), friends(el).find('img').attr('src')]),
  theme.friends.map((f) => [f.url, f.avatar]),
);
assert.equal(
  JSON.parse(read('dist/pagefind/pagefind-entry.json')).languages['zh-cn'].page_count,
  expected.size,
);
// Load the compiled search engine offline against the same files that the site serves.
globalThis.fetch = async (request) => {
  const url = new URL(request, origin);
  assert.ok(url.origin === origin && url.pathname.startsWith('/pagefind/'));
  return new Response(fs.readFileSync('dist' + url.pathname));
};
await pagefind.options({ basePath: '/pagefind/', baseUrl: '/' });
for (const term of ['水下', '计算机系统', 'broadcastMAC_example', 'CTF', 'ns-3']) {
  const { results } = await pagefind.search(term);
  assert.ok(results.length, term);
  for (const hit of results) {
    const { meta, url } = await hit.data();
    assert.ok(meta.title && expected.has(resolve(new URL(url, origin))), url);
  }
}
console.log(
  'Verified ' +
    files.length +
    ' pages, ' +
    expected.size +
    ' articles, legacy URLs, local links, pagination, friends, RSS and Pagefind.',
);
