// Offline component and rendering tests for the static route and exported file.
import { createCanvas } from '@napi-rs/canvas';
import { catalog } from '../src/craft/catalog.ts';
import { anchors, paintAtlas } from '../src/craft/atlas.ts';
import { Library, initial } from '../src/craft/scene.ts';
import { parseHTML, DOMParser } from 'linkedom';
import fs from 'node:fs';
import { parse } from 'yaml';
import assert from 'node:assert/strict';
import theme from '../craft.config.ts';
import { defineCraftConfig } from '../src/craft/config.ts';
import { normalizeFriends, normalizePost } from '../src/craft/content.ts';
const site = { title: 'Lake', url: 'https://example.org' };
const empty = defineCraftConfig({
  site,
  features: { clock: false },
  music: { allowLocal: false },
  scene: { hotbar: ['music', 'clock', 'book'] },
});
assert.deepEqual(
  empty.hotbar.map((i) => i.id),
  ['book'],
);
assert.throws(() => defineCraftConfig({ site, posts: { perPage: 0 } }));
assert.throws(() => defineCraftConfig({ site, scene: { pins: ['map', 'map'] } }));
assert.throws(() =>
  defineCraftConfig({ site, music: { tracks: [{ title: 'test', src: 'javascript:void(0)' }] } }),
);
assert.deepEqual(
  normalizeFriends([
    { list: [{ title: '友人', url: 'https://example.org', desc: '你好', logo: '/logo.png' }] },
  ]),
  [{ name: '友人', link: 'https://example.org', description: '你好', avatar: '/logo.png' }],
);
for (const key of ['published', 'date', 'pubDate', 'pubDatetime']) {
  const entry = normalizePost(
    { title: '湖', [key]: '2022-11-30', category: '生活', tags: '秋天' },
    '/lake/',
  );
  assert.deepEqual([entry.day, entry.categories, entry.tags], ['2022-11-30', ['生活'], ['秋天']]);
}
const read = (file) => fs.readFileSync(file, 'utf8');
const html = read('dist/craft/index.html');
const friends = parse(read('source/_data/links.yml')).flatMap((g) => g.list);
const entries = JSON.parse(parseHTML(html).document.querySelector('#books').textContent);
const names = Array.from(parseHTML(html).document.querySelectorAll('.shelf-signs button'), (el) =>
  el.textContent.trim(),
);
const library = catalog(entries, theme.options.shelfSize);
const sample = catalog([
  { ...entries[0], categories: ['新分类'], tags: ['新标签', '新标签'], day: '2030-01-01' },
]);
assert.deepEqual(
  sample.bindings.map((g) => [g.label, g.items]),
  [
    ['新分类', [0]],
    ['新标签', [0]],
    ['2030', [0]],
  ],
);
for (const vertical of [true, false]) {
  const chart = vertical ? createCanvas(220, 350) : createCanvas(436, 256);
  for (let count = 0; count <= (vertical ? 2 : 4); count++) {
    const coords = anchors(count, vertical);
    assert.equal(coords.length, count);
    paintAtlas(chart.getContext('2d'), coords, 1);
  }
}
const room = new Library(createCanvas, library.bindings);
for (const [w, h] of [
  [1280, 720],
  [1440, 900],
  [390, 844],
]) {
  const canvas = createCanvas(w, h);
  for (const night of [false, true]) {
    room.draw(
      canvas.getContext('2d'),
      { ...initial(), night, mx: night ? 0.5 : -0.6, t: 2, pan: w === 390 ? -220 : 0 },
      w,
      h,
      names,
    );
    for (const id of ['music', 'letter', 'compass', 'clock']) {
      const h = room.hits.find((h) => h.id === id);
      assert.equal(room.pick(h.x + h.w / 2, h.y + h.h / 2), id);
    }
    const spines = room.hits.filter((x) => typeof x.id === 'number');
    assert.equal(spines.length, library.bindings.length);
    for (const hit of spines) {
      const x = hit.x + hit.w / 2,
        y = hit.y + hit.h / 2;
      assert.equal(room.pick(x, y), hit.id);
      assert.ok(x > 0 && x < w && y > 0 && y < h);
    }
  }
}
for (const source of [html, ...process.argv.slice(2).map(read)]) {
  const { document, Event } = parseHTML(source);
  const $ = (s) => document.querySelector(s);
  const canvas = $('#world');
  const mapBuffer = createCanvas(436, 256);
  $('#atlas').getContext = () => mapBuffer.getContext('2d');
  const buffer = createCanvas(1280, 720);
  const create = document.createElement.bind(document);
  document.createElement = (tag) => (tag === 'canvas' ? createCanvas(1, 1) : create(tag));
  canvas.getContext = () => buffer.getContext('2d');
  Object.defineProperties(canvas, { clientWidth: { value: 1280 }, clientHeight: { value: 720 } });
  canvas.setPointerCapture = () => {};
  let frame;
  const storage = new Map();
  const dlg = $('dialog');
  dlg.showModal = () => {
    dlg.open = true;
  };
  dlg.close = () => {
    dlg.open = false;
    dlg.dispatchEvent(new Event('close'));
  };
  const env = {
    document,
    window: { addEventListener() {}, setTimeout },
    DOMParser,
    innerWidth: 1280,
    innerHeight: 720,
    devicePixelRatio: 1,
    localStorage: { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v) },
    matchMedia: () => ({ matches: true }),
    requestAnimationFrame: (fn) => (frame = fn),
    location: new URL('http://localhost/craft/'),
    fetch: async (url) => new Response(read('dist' + decodeURIComponent(url) + 'index.html')),
  };
  const module = $('script[type=module]');
  const script = module.getAttribute('src')
    ? read('dist' + module.getAttribute('src'))
    : module.textContent;
  new Function(...Object.keys(env), script)(...Object.values(env));
  frame(100);
  const flush = () => new Promise((r) => setImmediate(r));
  const click = async (selector) => {
    $(selector).click();
    await flush();
  };
  const items = () => Array.from(document.querySelectorAll('.item'), (b) => Number(b.dataset.read));
  const byGroup = (label) =>
    [...document.querySelectorAll('.chapters button')].find(
      (b) => b.querySelector('span').textContent === label,
    );
  assert.equal(names.length, 3);
  for (const [row, groups] of library.all.entries()) {
    await click('.shelf-signs [data-act=row' + row + ']');
    assert.equal($('.tabs [aria-pressed=true]').dataset.index, String(row));
    assert.equal(document.querySelectorAll('.chapters button').length, groups.length + 1);
    for (const { label, items } of groups)
      assert.equal(byGroup(label).querySelector('b').textContent, String(items.length));
    await click('.close');
  }
  room.draw(buffer.getContext('2d'), initial(), 1280, 720, names);
  for (const hit of room.hits.filter((h) => typeof h.id === 'number')) {
    const event = { clientX: hit.x + hit.w / 2, clientY: hit.y + hit.h / 2, button: 0, pointerId: 1 };
    canvas.onpointerdown(event);
    canvas.onpointerup(event);
    await flush();
    const group = library.bindings[hit.id];
    assert.equal(dlg.dataset.view, 'listing');
    assert.equal($('.chapter-heading h2').textContent, group.label);
    assert.deepEqual(items(), group.items.slice(0, theme.options.perPage));
    await click('.item');
    assert.equal($('.headline').textContent, entries[group.items[0]].title);
    assert.ok($('article .prose'));
    await click('.back');
    assert.equal($('.chapter-heading h2').textContent, group.label);
    await click('.close');
  }
  await click('.slot[data-act=book]');
  assert.equal($('.chapter-heading h2').textContent, '最新文章');
  const seen = [];
  while (true) {
    for (const btn of document.querySelectorAll('.item')) {
      assert.equal(btn.querySelector('b').textContent, entries[seen.length].title);
      seen.push(Number(btn.dataset.read));
    }
    if ($('.next-page').disabled) break;
    await click('.next-page');
  }
  assert.deepEqual(
    seen,
    entries.map((_, i) => i),
  );
  await click('.prev-page');
  const previous = items();
  await click('.item');
  await click('.older');
  assert.equal($('.headline').textContent, entries[previous[1]].title);
  await click('.back');
  assert.deepEqual(items(), previous);
  await click('.show-index');
  assert.ok(dlg.classList.contains('index-open'));
  await click('[data-index="1"]');
  byGroup('ns-3').click();
  await flush();
  assert.ok(!dlg.classList.contains('index-open'));
  assert.deepEqual(
    items(),
    entries.flatMap((p, i) => (p.tags.includes('ns-3') ? [i] : [])).slice(0, theme.options.perPage),
  );
  await click('.close');
  await click('[data-act=search]');
  $('input').value = 'broadcastMAC';
  $('input').oninput();
  assert.equal(items().length, 1);
  await click('.item');
  assert.ok($('article .prose pre'));
  await click('.save');
  await click('.close');
  await click('.slot[data-act=chest]');
  assert.equal(items().length, 1);
  await click('.item');
  assert.ok($('.older').disabled && $('.newer').disabled);
  await click('.back');
  assert.equal(items().length, 1);
  await click('.close');
  await click('.slot[data-act=map]');
  assert.equal(dlg.dataset.view, 'friends');
  const ports = [...document.querySelectorAll('.port')];
  assert.deepEqual(
    ports.map((p) => p.href),
    friends.map((f) => f.link),
  );
  assert.equal($('.east').hidden, friends.length <= 4);
  for (const [i, p] of ports.entries()) {
    if (i > 0 && i % 4 === 0) await click('.east');
    assert.ok(!p.hidden && p.style.left && p.style.top && p.querySelector('img').src);
    assert.equal(p.querySelector('.legend b').textContent, friends[i].name + ' ↗');
    assert.equal(p.querySelector('.legend span').textContent, friends[i].description);
  }
  assert.ok($('.east').disabled);
  await click('.close');
  await click('.slot[data-act=compass]');
  assert.ok($('article .prose'));
  const randomTitle = $('.headline').textContent;
  await click('.close');
  await click('.slot[data-act=clock]');
  assert.equal($('.item b').textContent, randomTitle);
  await click('.clear-history');
  assert.equal(items().length, 0);
  assert.equal(storage.get('craft:recent'), '[]');
  await click('.close');
  await click('.slot[data-act=letter]');
  assert.ok($('#letter a[href$="rss.xml"]'));
  assert.equal($('#letter h2').textContent, theme.profile.name);
  await click('.close');
  document.dispatchEvent(Object.assign(new Event('keydown'), { key: '9' }));
  assert.equal(dlg.dataset.view, 'music');
  const audio = $('audio');
  assert.equal(audio.volume, theme.options.music.volume);
  assert.equal($('.loop').getAttribute('aria-pressed'), 'true');
  await click('.loop');
  assert.equal($('.loop').getAttribute('aria-pressed'), 'false');
  let isPlaying = false;
  Object.defineProperty(audio, 'paused', { get: () => !isPlaying });
  audio.play = async () => {
    isPlaying = true;
    audio.onplay();
  };
  audio.pause = () => {
    isPlaying = false;
    audio.onpause();
  };
  const selection = $('.local-music');
  Object.defineProperty(selection, 'files', {
    value: [new File([], 'Live.ogg'), new File([], 'Demo.mp3')],
  });
  selection.onchange();
  assert.equal($('.song').textContent, 'Live');
  assert.ok($('.room').classList.contains('playing'));
  audio.onended();
  assert.equal($('.song').textContent, 'Demo');
  await click('.tracks [aria-pressed=true]');
  assert.ok(!$('.room').classList.contains('playing'));
  await click('.close');
  await click('.tool[data-act=lamp]');
  assert.equal(storage.get('craft:night'), '1');
  frame(500);
  console.log(
    module.getAttribute('src') ? 'Web' : 'Standalone',
    library.bindings.length,
    'spines, full titles, paging, search, collection, reading, map, random post, history, profile, player controls and light tests passed.',
  );
}
