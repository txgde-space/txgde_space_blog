'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const code = fs.readFileSync(require.resolve('../src/craft/analytics.js'), 'utf8');

const currentScript = { dataset: {
  origin: 'https://blog.txgde.space', scripts: '[]', counter: 'vercount', views: '次阅读',
} };

test('local and deployment previews never access the counter or DOM', () => {
  for (const origin of ['http://localhost:4000', 'http://127.0.0.1:4000', 'https://preview.vercel.app', 'https://blog.txgde.space.evil.example', 'http://blog.txgde.space', 'https://blog.txgde.space:4000']) {
    vm.runInNewContext(code, { document: {currentScript}, window: { location: { origin } } });
  }
});

test('production loads asynchronously and replaces the loader on navigation', () => {
  const scripts = [];
  const document = {
    currentScript,
    addEventListener() {},
    createElement: () => ({ dataset: {}, remove() { scripts.splice(scripts.indexOf(this), 1); } }),
    querySelectorAll: () => [...scripts],
    body: { appendChild: script => scripts.push(script) }
  };
  const context = { window: { location: { origin: 'https://blog.txgde.space' } }, document };
  vm.runInNewContext(code, context);
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0].src, 'https://cn.vercount.one/js');
  assert.equal(scripts[0].async, true);
  const first = scripts[0];
  vm.runInNewContext(code, context);
  assert.equal(scripts.length, 1);
  assert.notEqual(scripts[0], first);
});

test('room reads use the original URL once and ignore stale replies and external pages', async () => {
  const origin = 'https://blog.txgde.space';
  const requests = [];
  const total = {};
  let onRead;
  const document = {
    currentScript,
    createElement: () => ({ dataset: {} }),
    querySelectorAll: () => [],
    body: { appendChild() {} },
    addEventListener(event, handle) { assert.equal(event, 'craft:read'); onRead = handle; },
    getElementById(id) { assert.equal(id, 'busuanzi_value_site_pv'); return total; },
  };
  const fetch = async (endpoint, opts) => {
    assert.equal(endpoint, 'https://events.vercount.one/api/v2/log');
    assert.equal(opts.method, 'POST');
    requests.push(JSON.parse(opts.body));
    return { ok: true, json: async () => ({status: 'success', data: {page_pv: 18, site_pv: 6052}}) };
  };
  vm.runInNewContext(code, {window: {location: {origin}}, document, fetch, URL, AbortSignal});
  const target = {isConnected: true, append(value) { this.value = value; }};
  const url = origin + '/2021/09/09/[CTFHub]Re2Shellcode/';
  await onRead({detail: {url: 'https://example.org/'}, target});
  await onRead({detail: {url}, target});
  assert.deepEqual(requests, [{url, isNewUv: false}]);
  assert.match(target.value, /18 次阅读/);
  assert.equal(total.textContent, '6052');
  const old = {...target, value: ''};
  const pending = onRead({detail: {url}, target: old});
  old.isConnected = false;
  await pending;
  assert.equal(old.value, '');
});

test('custom analytics scripts run only on the configured origin without Vercount', () => {
  const results = [];
  const origin = 'https://example.org';
  const scripts = JSON.stringify([{ src: '/stats.js', attributes: { 'data-id': 'sample' } }]);
  const document = {
    currentScript: { dataset: { origin, scripts } },
    createElement: () => ({ setAttribute(name, value) { this[name] = value; } }),
    body: { appendChild(el) { results.push(el); } },
  };
  for (const url of ['https://preview.example.org', origin])
    vm.runInNewContext(code, { document, window: { location: { origin: url } } });
  assert.equal(results.length, 1);
  assert.equal(results[0].src, '/stats.js');
  assert.equal(results[0]['data-id'], 'sample');
});
