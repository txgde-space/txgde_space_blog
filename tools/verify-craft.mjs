// Offline component and rendering tests for the static route and exported file.
import { createCanvas } from '@napi-rs/canvas';
import { Library, initial } from '../src/craft/scene.ts';
import { parseHTML, DOMParser } from 'linkedom';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const read = (file) => fs.readFileSync(file, 'utf8');
const html = read('dist/craft/index.html');
const entries = JSON.parse(parseHTML(html).document.querySelector('#books').textContent);
const room = new Library(
  createCanvas,
  entries.map(() => 1),
);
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
    );
    const spines = room.hits.filter((x) => typeof x.id === 'number');
    assert.equal(spines.length, entries.length);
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
    localStorage: { getItem: (k) => storage.get(k), setItem: (k, v) => storage.set(k, v) },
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
  await click('.slot[data-act=shelf]');
  assert.equal(document.querySelectorAll('.item').length, entries.length);
  await click('[data-cat=CTF]');
  assert.equal(document.querySelectorAll('.item').length, entries.filter((p) => p.cat === 'CTF').length);
  await click('.close');
  await click('[data-act=search]');
  $('input').value = 'broadcastMAC';
  $('input').oninput();
  assert.equal(document.querySelectorAll('.item').length, 1);
  await click('.item');
  assert.ok($('article .prose pre'));
  await click('.save');
  await click('.close');
  await click('.slot[data-act=chest]');
  assert.equal(document.querySelectorAll('.item').length, 1);
  await click('.item');
  await click('.older');
  assert.match($('.headline').textContent, /first.cc/);
  await click('.back');
  assert.equal(document.querySelectorAll('.item').length, 1);
  await click('.close');
  await click('.slot[data-act=map]');
  assert.equal(document.querySelectorAll('.islands a').length, 2);
  await click('.close');
  await click('.tool[data-act=lamp]');
  assert.equal(storage.get('craft:night'), '1');
  frame(200);
  const p = { clientX: 58, clientY: 174, button: 0, pointerId: 2 };
  canvas.onpointerdown(p);
  canvas.onpointerup(p);
  await flush();
  assert.ok(dlg.open);
  assert.equal($('.headline').textContent, entries[0].title);
  assert.ok($('article .prose'));
  console.log(
    module.getAttribute('src') ? 'Web' : 'Standalone',
    'book selection, search, collection, paging, friends and light tests passed.',
  );
}
