import fs from 'node:fs';
import assert from 'node:assert/strict';
import { load } from 'cheerio';
import { parse } from 'yaml';
import * as pagefind from '../dist/pagefind/pagefind.js';

const origin = 'https://blog.txgde.space';
const read = (path) => fs.readFileSync(path, 'utf8');
const html = (path) => load(read('dist/' + path));
const legacy = JSON.parse(read('test/fixtures/legacy-posts.json'));
const files = fs.readdirSync('dist', { recursive: true }).filter((p) => p.endsWith('.html'));
const expected = new Set();
const previews = [];
const resolve = (url) =>
  decodeURIComponent(url.pathname).slice(1) + (url.pathname.endsWith('/') ? 'index.html' : '');

for (const file of files) {
  const $ = html(file);
  const base = new URL('/' + file, origin);
  const canonical = new URL($('link[rel=canonical]').attr('href'));
  assert.equal(canonical.origin, origin);
  assert.equal($('#world').length, 1, file);
  assert.equal($('#static-page').length, 1, file);
  assert.equal($('.mast, .footline').length, 0, file);
  if (file !== 'index.html') assert.ok($('#static-page').attr('data-destination'), file);
  assert.equal(resolve(canonical), file);
  assert.equal($('script[src="/js/site-counter.js"]').length, 1);
  for (const key of ['site_pv', 'site_uv']) assert.equal($('#busuanzi_value_' + key).length, 1, file);
  if ($('[data-pagefind-body]').length) {
    assert.equal($('#busuanzi_value_page_pv').length, 1, file);
    expected.add(file);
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
const groups = parse(read('source/_data/links.yml'));
const friends = html('friends/index.html');
assert.deepEqual(
  friends('.friend')
    .toArray()
    .map((el) => [friends(el).attr('href'), friends(el).find('img').attr('src')]),
  groups.flatMap((g) => g.list.map((f) => [f.link, f.avatar])),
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
