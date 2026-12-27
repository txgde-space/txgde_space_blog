// Smoke-test the compiled room with the site's actual component selection.
import { createCanvas } from '@napi-rs/canvas';
import { parseHTML, DOMParser } from 'linkedom';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export function exerciseRoom(dist, file, phone = false, storage = new Map()) {
  const { document, Event } = parseHTML(fs.readFileSync(file, 'utf8'));
  const find = (selector) => document.querySelector(selector);
  const canvas = find('#world'),
    panel = find('#panel');
  const options = JSON.parse(find('#craft-options').textContent);
  for (const el of document.querySelectorAll('[data-component],.pin,header [data-act]')) {
    const id = el.dataset.component ?? el.dataset.act;
    assert.ok(options.enabled.includes(id), 'Dangling control ' + id);
  }
  const width = phone ? 640 : 1280,
    height = (width * 9) / 16;
  const buffer = createCanvas(width, height);
  const create = document.createElement.bind(document);
  document.createElement = (tag) => (tag === 'canvas' ? createCanvas(1, 1) : create(tag));
  const context = buffer.getContext('2d');
  const drawImage = context.drawImage.bind(context);
  let paints = 0;
  context.drawImage = (...args) => {
    paints++;
    return drawImage(...args);
  };
  canvas.getContext = () => context;
  Object.defineProperties(canvas, { clientWidth: { value: width }, clientHeight: { value: height } });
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
    CustomEvent: document.defaultView.CustomEvent,
    window: { addEventListener() {}, setTimeout: () => 0 },
    DOMParser,
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
    },
    innerWidth: phone ? height : width,
    innerHeight: phone ? width : height,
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
  frame();
  const minute = Math.floor(Date.now() / 60000);
  const idle = paints;
  frame();
  if (minute === Math.floor(Date.now() / 60000))
    assert.equal(paints, idle, 'Reduced motion must not repaint a still room');
  const tap = (x, y) => {
    const event = {
      pointerId: 1,
      clientX: phone ? height - y : x * 2,
      clientY: phone ? x : y * 2,
      button: 0,
    };
    canvas.onpointerdown(event);
    canvas.onpointerup(event);
    frame();
  };
  if (!panel.open && find('[data-act=lamp]')) {
    const night = document.documentElement.classList.contains('night');
    find('[data-act=lamp]').click();
    frame();
    assert.notEqual(document.documentElement.classList.contains('night'), night);
    assert.ok(paints > idle, 'Light switch must repaint the room');
  }
  return { canvas, find, panel, options, tap, frame, buffer };
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  for (const file of ['dist/index.html', ...process.argv.slice(2)]) {
    const { options, find } = exerciseRoom('dist', file);
    assert.equal(find('body').hasAttribute('data-rotated'), false);
    if (options.mobileLandscape) {
      const mobile = exerciseRoom('dist', file, true, new Map([['craft:language', 'en']]));
      if (options.enabled.includes('language') && options.languages.includes('en')) assert.equal(mobile.find('html').lang, 'en');
      assert.ok(mobile.find('body').hasAttribute('data-rotated'));
      if (options.enabled.includes('book')) {
        const [x, y] = options.layout.book ?? [0, 0];
        const [dx, dy] = options.layout.table ?? [0, 0];
        mobile.tap(316 + x + dx, 270 + y + dy);
        assert.equal(mobile.panel.dataset.view, 'listing');
        if (options.enabled.includes('language') && options.languages.includes('en')) {
          assert.match(mobile.find('.chapter-heading small').textContent, /^\d+ posts?$/);
          assert.match(mobile.find('.pagination span').textContent, /^Page 1 of/);
        }
        mobile.panel.close();
        mobile.frame();
      }
      if (options.enabled.includes('map')) {
        const [x, y] = options.layout.map ?? [0, 0];
        const [dx, dy] = options.layout.rightWall ?? [0, 0];
        mobile.tap(550 + x + dx, 150 + y + dy);
        assert.equal(mobile.panel.dataset.view, 'friends');
        const chart = mobile.find('#friends');
        chart.getBoundingClientRect = () => ({ width: 300, height: 500, top: 0, left: 0 });
        const touch = (pointerId, clientY) => ({
          pointerId,
          clientX: 150,
          clientY,
          button: 0,
          target: chart,
        });
        chart.onpointerdown(touch(1, 200));
        chart.onpointerdown(touch(2, 300));
        chart.onpointermove(touch(2, 400));
        chart.onpointerup(touch(2, 400));
        const home = mobile.find('.home-base'),
          before = home.style.left;
        chart.onpointermove(touch(1, 150));
        assert.ok(parseFloat(home.style.left) < parseFloat(before));
      }
    }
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
