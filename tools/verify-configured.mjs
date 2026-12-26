// Smoke-test the compiled room with the site's actual component selection.
import { createCanvas } from '@napi-rs/canvas';
import { parseHTML, DOMParser } from 'linkedom';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export function exerciseRoom(dist, file) {
  const { document, Event } = parseHTML(fs.readFileSync(file, 'utf8'));
  const find = (selector) => document.querySelector(selector);
  const canvas = find('#world'),
    panel = find('#panel');
  const options = JSON.parse(find('#craft-options').textContent);
  for (const el of document.querySelectorAll('[data-component],.slot,.pin,header [data-act]')) {
    const id = el.dataset.component ?? el.dataset.act;
    assert.ok(options.enabled.includes(id), 'Dangling control ' + id);
  }
  const buffer = createCanvas(1280, 720);
  const create = document.createElement.bind(document);
  document.createElement = (tag) => (tag === 'canvas' ? createCanvas(1, 1) : create(tag));
  canvas.getContext = () => buffer.getContext('2d');
  Object.defineProperties(canvas, { clientWidth: { value: 1280 }, clientHeight: { value: 720 } });
  canvas.setPointerCapture = () => {};
  panel.showModal = () => {
    panel.open = true;
  };
  panel.close = () => {
    panel.open = false;
    panel.dispatchEvent(new Event('close'));
  };
  let raf,
    now = 0;
  const frame = () => raf((now += 100));
  const env = {
    document,
    window: { addEventListener() {}, setTimeout: () => 0 },
    DOMParser,
    innerWidth: 1280,
    innerHeight: 720,
    devicePixelRatio: 1,
    requestAnimationFrame: (fn) => (raf = fn),
    matchMedia: () => ({ matches: true }),
    location: new URL('https://example.org/'),
    fetch: () => {
      throw Error('Network requested during initial render');
    },
  };
  const module = [...document.querySelectorAll('script[type=module]')].find((el) => {
    const code = el.src ? fs.readFileSync(path.join(dist, el.src), 'utf8') : el.textContent;
    return code.includes('#craft-options');
  });
  assert.ok(module, 'Missing room client');
  const code = module.src ? fs.readFileSync(path.join(dist, module.src), 'utf8') : module.textContent;
  new Function(...Object.keys(env), code)(...Object.values(env));
  frame();
  frame();
  assert.ok(!find('#generation') && !find('.room').hasAttribute('inert'));
  assert.ok(options.windows.includes(canvas.dataset.scenery));
  const tap = (x, y) => {
    const event = { pointerId: 1, clientX: x * 2, clientY: y * 2, button: 0 };
    canvas.onpointerdown(event);
    canvas.onpointerup(event);
    frame();
  };
  if (find('[data-act=lamp]')) {
    const night = document.documentElement.classList.contains('night');
    find('[data-act=lamp]').click();
    frame();
    assert.notEqual(document.documentElement.classList.contains('night'), night);
  }
  return { canvas, find, panel, options, tap, frame, buffer };
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  for (const file of ['dist/craft/index.html', ...process.argv.slice(2)]) {
    const { options } = exerciseRoom('dist', file);
    console.log(
      'Verified configured room:',
      file,
      options.windows.length,
      'views,',
      options.enabled.length,
      'active components.',
    );
  }
}
