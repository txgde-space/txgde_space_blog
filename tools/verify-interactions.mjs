// Exercise the built site's own handlers with an in-memory DOM and local search files.
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { parseHTML, DOMParser } from 'linkedom';
import { setTimeout as delay } from 'node:timers/promises';
import * as pagefind from '../dist/pagefind/pagefind.js';

const { document, Event } = parseHTML(readFileSync('dist/posts/index.html', 'utf8'));
const get = (s) => document.querySelector(s);
const store = new Map();
const storage = { getItem: (k) => store.get(k), setItem: (k, v) => store.set(k, v) };
const dialog = get('dialog');
dialog.showModal = () => (dialog.open = true);
dialog.close = () => (dialog.open = false);
const input = get('#query');
input.select = () => {};
globalThis.fetch = async (file) => {
  const { pathname } = new URL(file, 'https://blog.txgde.space');
  assert.ok(pathname.startsWith('/pagefind/'));
  return new Response(readFileSync('dist' + pathname));
};
await pagefind.options({ basePath: '/pagefind/', baseUrl: '/' });
for (const script of document.querySelectorAll('script:not([src])')) {
  const source = script.textContent.replace(
    /import\(['"]\/pagefind\/pagefind.js['"]\)/,
    'Promise.resolve(pagefind)',
  );
  const run = new Function('document', 'localStorage', 'pagefind', 'DOMParser', source);
  run(document, storage, pagefind, DOMParser);
}
assert.equal(document.documentElement.dataset.theme, 'light');
get('.theme').click();
assert.equal(store.get('thou-theme'), 'dark');
get('.theme').click();
assert.equal(document.documentElement.dataset.theme, 'light');
get('#menu').click();
assert.ok(get('#nav.open'));
document.dispatchEvent(Object.assign(new Event('keydown'), { key: 'Escape' }));
assert.equal(get('#nav.open'), null);
document.dispatchEvent(Object.assign(new Event('keydown'), { key: 'k', ctrlKey: true }));
assert.ok(dialog.open);
async function waitForResults() {
  for (let i = 0; i < 60 && get('.results').textContent === '搜索中…'; i++) await delay(25);
}
get('.suggestions button').click();
await waitForResults();
assert.ok(get('.results a'), get('.results').textContent);
for (const q of ['CTF', '水下']) {
  input.value = q;
  input.dispatchEvent(new Event('input'));
}
await waitForResults();
assert.match(get('.results a').textContent, /broadcastMAC_example/);
assert.ok(get('.results small').textContent.length > 0);
input.value = '';
input.dispatchEvent(new Event('input'));
assert.ok(!get('.suggestions').hidden);
get('#search-close').click();
assert.ok(!dialog.open);
console.log('Verified menu, persisted theme, search shortcut, suggested tags and rapid input.');
