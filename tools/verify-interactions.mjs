// Exercise the deployed client against real prerendered routes without network access.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import * as pagefind from '../dist/pagefind/pagefind.js';
import { exerciseRoom } from './verify-configured.mjs';

const enter = (url) => exerciseRoom('dist', 'dist' + decodeURIComponent(url) + 'index.html');
const { find, panel, frame } = enter('/posts/');
const entries = JSON.parse(find('#books').textContent);
assert.equal(panel.dataset.view, 'listing');
assert.equal(find('.item b').textContent, entries[0].title);
for (const [url, row] of [
  ['/categories/', 0],
  ['/tags/', 1],
  ['/archives/', 2],
]) {
  const room = enter(url);
  assert.equal(room.panel.dataset.view, 'listing');
  assert.equal(room.find('.tabs [aria-pressed=true]').dataset.index, String(row));
}
for (const [url, matches] of [
  ['/categories/学习笔记/研究生/', (p) => p.categories.join('/') === '学习笔记/研究生'],
  ['/tags/CTFHub/', (p) => p.tags.includes('CTFHub')],
  ['/archives/2021/09/', (p) => p.day.startsWith('2021-09')],
  ['/page/2/', (_, i) => i >= 10 && i < 20],
]) {
  const room = enter(url);
  const expected = entries.filter(matches).map((p) => p.title);
  const actual = [];
  do {
    for (const node of room.panel.querySelectorAll('.item b')) actual.push(node.textContent);
    if (room.find('.next-page').disabled) break;
    room.find('.next-page').click();
  } while (actual.length <= entries.length);
  assert.deepEqual(actual, expected, url);
}
assert.equal(enter('/friends/').panel.dataset.view, 'friends');
assert.ok(enter('/about/').find('#document-page .prose'));
for (const entry of [entries[0], entries.at(-1)]) {
  const room = enter(entry.url);
  assert.equal(room.panel.dataset.view, 'reading');
  assert.equal(room.find('#reading .headline').textContent, entry.title);
  assert.ok(room.find('#reading .prose'));
  assert.ok(room.find('#reading .craft-credits'));
  assert.ok(room.find('#reading [data-page-counter]'));
  const cancel = new room.panel.ownerDocument.defaultView.Event('cancel', { cancelable: true });
  room.panel.dispatchEvent(cancel);
  assert.ok(cancel.defaultPrevented && room.panel.open);
  assert.equal(room.panel.dataset.view, 'listing');
  assert.ok([...room.panel.querySelectorAll('.item b')].some((n) => n.textContent === entry.title));
  room.panel.close();
  room.frame();
  assert.ok(!room.panel.open && !room.find('.room').hasAttribute('inert'));
}

const document = panel.ownerDocument;
const { Event } = document.defaultView;
const origin = 'https://blog.txgde.space';
globalThis.fetch = async (file) => {
  const { pathname } = new URL(file, origin);
  assert.ok(pathname.startsWith('/pagefind/'));
  return new Response(readFileSync('dist' + pathname));
};
await pagefind.options({ basePath: '/pagefind/', baseUrl: '/' });
const source = find('script[data-fulltext]').textContent.replace(
  /import\(['"]\/pagefind\/pagefind.js['"]\)/,
  'Promise.resolve(pagefind)',
);
new Function('document', 'pagefind', source)(document, pagefind);
document.dispatchEvent(Object.assign(new Event('keydown'), { key: 'k', ctrlKey: true }));
assert.ok(panel.open && !find('.filters').hidden);
const input = find('.filters input');
for (const term of ['CTF', 'AquaSimHelper']) {
  input.value = term;
  input.oninput();
}
for (let i = 0; i < 100 && !find('.item'); i++) await delay(25);
assert.match(find('.item b')?.textContent || '', /broadcastMAC_example/);
input.value = '';
input.oninput();
assert.equal(find('.item b').textContent, entries[0].title);
panel.close();
frame();
assert.equal(panel.open, false);
console.log(
  'Verified room permalinks, filtered shelves, direct reading, close, search shortcut and Pagefind.',
);
