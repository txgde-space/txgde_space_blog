// Offline component and rendering tests for the static route and exported file.
import { createCanvas } from '@napi-rs/canvas';
import { parseHTML, DOMParser } from 'linkedom';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { runnerImport } from 'vite';
const {
  module: {
    theme,
    tiltTracker,
    cameraAxis,
    departingPage,
    turnAxis,
    foldGeometry,
    paintCurl,
    bookSize,
    chartSize,
    paperAngle,
    closeFlight,
    flightFrame,
    reverseFlight,
    parsePlaylist,
    attachPlayer,
    catalog,
    createWorld,
    resolveSeed,
    createAtlas,
    fitMap,
    changeView,
    scenery,
    paintPanorama,
    pickWindow,
    prepareWorld,
    RackScroll,
    resolveProjects,
    inscription,
    clockSize,
    drawClock,
    clockRows,
    clockInk,
    localMinute,
    uptime,
    deskIdle,
    deskPose,
    drawDeskBook,
    Library,
    initial,
    defineCraftConfig,
    letterDocument,
    normalizeFriends,
    normalizePost,
  },
} = await runnerImport('./tools/craft-test-api.ts', { configFile: false });
const site = { title: 'Lake', url: 'https://example.org' };
{
  assert.equal(defineCraftConfig({ site }).site.logo, true);
  for (const setting of [
    { reader: { maxWidth: -2 } }, { reader: { outlineOpen: 'yes' } }, { reader: { showProgress: 1 } },
    { animation: { turnSpeed: 0 } }, { animation: { cameraSpeed: Infinity } },
    { appearance: { night: { ink: 'blue;' } } }, { appearance: { fontFamily: 'a; color:red' } },
    { layout: { map: [1] } }, { layout: { shelf: [3, NaN] } },
    { i18n: { languages: ['en'] } }, { i18n: { languages: ['zh-CN', 'unknown'] } },
    { analytics: { scripts: [{ src: 'javascript:void(0)' }] } },
    { analytics: { scripts: [{ src: '/test', attributes: { onload: 'x' } }] } },
  ]) assert.throws(() => defineCraftConfig({ site, ...setting }));
  assert.equal(defineCraftConfig({ site }).analytics.vercount, false);
  assert.throws(() => defineCraftConfig({ site, features: { cat: 1 } }), /features.cat/);
  assert.throws(() => defineCraftConfig({ site, scene: { loading: 'no' } }), /scene.loading/);
  assert.throws(() => defineCraftConfig({ site, navigation: [{ name: 'X', url: '/', icon: 'javascript:bad' }] }));
  assert.equal(defineCraftConfig({ site, analytics: { vercount: true } }).analytics.vercount, true);
  assert.ok(!defineCraftConfig({ site, i18n: { languages: ['zh-CN'] } }).enabled.includes('language'));
  const defaults = defineCraftConfig({ site }).footer;
  assert.deepEqual(defaults.records, []);
  assert.equal(defaults.copyright, '© ' + new Date().getFullYear() + ' Lake. All Rights Reserved.');
  assert.deepEqual(defaults.links.map((link) => link.url), ['/rss.xml', '/sitemap.xml']);
  const empty = { scripts: [], customHtml: '', records: [], copyright: '', links: [], poweredBy: [] };
  assert.deepEqual(defineCraftConfig({ site, footer: empty }).footer, empty);
  for (const key of ['records', 'links', 'poweredBy'])
    assert.throws(() => defineCraftConfig({ site, footer: { [key]: [{ name: 'X', url: 'javascript:bad' }] } }));
  assert.throws(() => defineCraftConfig({ site, footer: { copyright: 7 } }));
  const seo = { image: '/cover.png', verification: { google: 'example-code', bing: '', baidu: '' } };
  assert.deepEqual(defineCraftConfig({ site, seo }).seo, seo);
  assert.throws(() => defineCraftConfig({ site, seo: { image: 'javascript:void(0)' } }));
  assert.throws(() => defineCraftConfig({ site, seo: { verification: { google: '<meta>' } } }));
  assert.throws(() => defineCraftConfig({ site: { ...site, logo: 7 } }), /logo/);
  assert.ok(defineCraftConfig({ site }).enabled.includes('tilt'));
  assert.ok(!defineCraftConfig({ site, scene: { parallax: false } }).enabled.includes('tilt'));
  assert.ok(!defineCraftConfig({ site, features: { tilt: false } }).enabled.includes('tilt'));
  assert.throws(
    () => defineCraftConfig({ site, components: { compass: { label: { day: 1 } } } }),
    /label/,
  );
  const personal = [{ name: 'Profile', url: '/about/' }];
  assert.deepEqual(defineCraftConfig({ site, profile: { name: 'A', links: personal } }).navigation, []);
  const configured = defineCraftConfig({
    site: { ...site, logo: 'https://example.org/logo.png' },
    navigation: [{ name: 'Home', icon: '/home.svg', url: '/' }],
    footer: { scripts: [{ src: '/one.js' }, { src: site.url + '/one.js' }, { code: 'void 0' }, { code: 'void 0' }] },
  });
  assert.equal(configured.footer.scripts.length, 2);
  assert.equal(configured.navigation[0].icon, '/home.svg');
  assert.throws(() => defineCraftConfig({ site, footer: { customHtml: '<script>void 0</script>' } }));
  assert.throws(() => defineCraftConfig({ site, footer: { scripts: [{ src: 'javascript:bad' }] } }));
  assert.throws(() => defineCraftConfig({ site, license: { enable: true, name: 'CC', url: 'javascript:bad' } }));
  for (const settings of [{ float: 1 }, { pageInterval: -1 }, { pageInterval: Infinity }])
    assert.throws(() => defineCraftConfig({ site, components: { book: { settings } } }), /book.settings/);
  const tiltConfig = (defaultOn) =>
    defineCraftConfig({ site, components: { tilt: { settings: { defaultOn } } } });
  assert.ok(tiltConfig(false).enabled.includes('tilt'));
  assert.throws(() => tiltConfig('off'), /defaultOn/);
  const pool = (window) => defineCraftConfig({ site, scene: { window } }).options.windows;
  assert.deepEqual(pool('random'), Object.keys(scenery));
  const ids = pool('random');
  const [first, second] = ids;
  assert.equal(pickWindow(pool(first), first), first);
  if (second) assert.equal(pickWindow(pool([first, second]), first), second);
  for (const invalid of [[], 'invalid id', [first, first], [first, 'random']])
    assert.throws(() => pool(invalid), /scene.window/);
  const previews = new Set();
  for (const id of pool('random')) {
    if (ids.length > 1) assert.notEqual(pickWindow(ids, id), id);
    if (!['cherry', 'snow', 'valley', 'coast'].includes(id)) continue;
    const pano = createCanvas(336, 189);
    paintPanorama(pano.getContext('2d'), false, id);
    const daylight = brightness(pano);
    previews.add(pano.toBuffer('image/png').toString('base64'));
    paintPanorama(pano.getContext('2d'), true, id);
    assert.ok(brightness(pano) < daylight);
    previews.add(pano.toBuffer('image/png').toString('base64'));
  }
  assert.equal(
    previews.size,
    ids.filter((id) => ['cherry', 'snow', 'valley', 'coast'].includes(id)).length * 2,
  );
}
// Portrait entry followed by a physical turn, with and without OS rotation lock.
for (const native of [false, true]) {
  const tilt = tiltTracker();
  const angle = native ? 90 : 0;
  const neutral = { x: 0, y: 0 };
  assert.deepEqual(tilt(58, 0, 0, true, 10), neutral);
  assert.deepEqual(tilt(14, -54, angle, !native, 300), neutral);
  assert.deepEqual(tilt(0, -58, angle, !native, 420), neutral);
  assert.ok(tilt(10, -58, angle, !native, 460).x > 0.3);
  assert.ok(tilt(-10, -58, angle, !native, 520).x < -0.3);
  assert.ok(Math.abs(tilt(0, -68, angle, !native, 630).y) > 0.3);
  assert.deepEqual(tilt(58, 0, 0, true, 1000), neutral);
}
// A missing or stalled web font must not keep the shell invisible.
assert.equal(defineCraftConfig({ site }).options.mobileLandscape, true);
assert.ok(defineCraftConfig({ site }).enabled.includes('rotate-hint'));
for (const override of [{ scene: { mobileLandscape: false } }, { features: { 'rotate-hint': false } }])
  assert.ok(!defineCraftConfig({ site, ...override }).enabled.includes('rotate-hint'));
assert.equal(
  defineCraftConfig({ site, scene: { mobileLandscape: false } }).options.mobileLandscape,
  false,
);
assert.throws(() => defineCraftConfig({ site, scene: { mobileLandscape: 'on' } }), /mobileLandscape/);
assert.equal(defineCraftConfig({ site, scene: { loading: false } }).loading, false);
{
  const { document } = parseHTML('<main inert></main>');
  const room = document.querySelector('main');
  document.fonts = { load: () => new Promise(() => {}) };
  const boot = prepareWorld(room, false, 'valley');
  assert.equal(boot(100, {}, false), false);
  assert.equal(boot(1700, {}, false), true);
  assert.ok(!room.hasAttribute('inert'));
}
// A cached font and a failed font both reveal the first usable frame without drawing the loader.
for (const load of [() => Promise.resolve([]), () => Promise.reject(new Error('offline'))]) {
  const { document } = parseHTML('<div id="generation"><canvas hidden></canvas></div><main inert></main>');
  const room = document.querySelector('main');
  document.fonts = { load };
  const boot = prepareWorld(room, false, 'valley');
  await Promise.resolve();
  assert.equal(boot(0, {}, false), true);
  assert.ok(!document.querySelector('#generation') && !room.hasAttribute('inert'));
}
// The sun rises on the left, reaches the top at noon and sets on the right.
assert.equal(clockSize.w / clockSize.h, 14 / 15);
const dial = createCanvas(clockSize.w, clockSize.h).getContext('2d');
const noon = clockRows(720);
assert.equal(localMinute(new Date(2025, 0, 1, 23, 59, 59)), 1439);
for (const [hour, x, y, light] of [
  [6, 4, 7, 'U'],
  [12, 7, 4, 'U'],
  [18, 11, 7, 'U'],
  [0, 7, 4, 'M'],
]) {
  const minute = localMinute(new Date(2025, 0, 1, hour));
  const rows = clockRows(minute);
  assert.deepEqual(rows.slice(8), noon.slice(8));
  assert.equal(rows[y][x], light);
  drawClock(dial, minute);
  const pixel = dial.getImageData(2 * (x - 1), 2 * y, 1, 1).data;
  assert.equal('#' + Buffer.from(pixel).toString('hex'), clockInk[light] + 'ff');
}
const since = Date.parse('2021-10-17T11:45:14+08:00');
assert.deepEqual(uptime(since, since - 1), { days: 0, clock: '00:00:00' });
assert.deepEqual(uptime(since, since + 86399999), { days: 0, clock: '23:59:59' });
assert.deepEqual(uptime(since, since + 86400000), { days: 1, clock: '00:00:00' });
assert.ok(!defineCraftConfig({ site }).enabled.includes('notice'));
assert.ok(!defineCraftConfig({ site }).enabled.includes('letter'));
assert.ok(
  !defineCraftConfig({
    site,
    letter: { url: '/posts/guide/' },
    features: { letter: false },
  }).enabled.includes('letter'),
);
assert.throws(() => defineCraftConfig({ site, letter: { url: 'https://example.net/' } }));
const guide = { url: '/posts/%E4%BF%A1/', title: '信' };
assert.equal(letterDocument('/posts/信', [{ url: '/other/' }, guide]), guide);
assert.equal(letterDocument('/posts/信/', [guide, { url: '/other/' }]), guide);
assert.throws(() => letterDocument('/missing/', [guide]), /letter.url/);
assert.throws(() => letterDocument(guide.url, [guide, guide]), /letter.url/);
assert.ok(!defineCraftConfig({ site, projects: { items: [] } }).enabled.includes('projects'));
assert.throws(() => defineCraftConfig({ site, siteInfo: { since: '2021-10-17T11:45:14' } }));
assert.equal(theme.options.started, since);
const empty = defineCraftConfig({
  site,
  features: { clock: false },
  music: { api: '  ' },
  scene: { toolbar: ['music', 'clock', 'book'] },
});
assert.deepEqual(
  empty.toolbar.map((i) => i.id),
  ['book'],
);
assert.throws(() => defineCraftConfig({ site, posts: { perPage: 0 } }));
assert.throws(() => defineCraftConfig({ site, scene: { pins: ['map', 'map'] } }));
assert.throws(() => defineCraftConfig({ site, music: { api: 'javascript:void(0)' } }));
assert.deepEqual(
  normalizeFriends([
    { list: [{ title: '友人', url: 'https://example.org', desc: '你好', logo: '/logo.png' }] },
  ]),
  [{ name: '友人', url: 'https://example.org', description: '你好', avatar: '/logo.png' }],
);
for (const key of ['published', 'date', 'pubDate', 'pubDatetime']) {
  const entry = normalizePost(
    { title: '湖', [key]: '2022-11-30', category: '生活', tags: '秋天' },
    '/lake/',
  );
  assert.deepEqual([entry.day, entry.categories, entry.tags], ['2022-11-30', ['生活'], ['秋天']]);
}
const read = (file) => fs.readFileSync(file, 'utf8');
const html = read('dist/index.html');
const friends = theme.friends;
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
for (const seed of [0, 164, 0xffffffff]) assert.equal(resolveSeed(seed), seed);
for (const seed of [-1, 1.5, 0x100000000, '42'])
  assert.throws(() => defineCraftConfig({ site, components: { map: { settings: { seed } } } }), /map.settings.seed/);
{
  const random = Math.random;
  try {
    let calls = 0;
    Math.random = () => ++calls / 8;
    for (const seed of ['', ' ', undefined, null]) assert.equal(resolveSeed(seed), calls * 2 ** 29);
    assert.equal(calls, 4);
  } finally {
    Math.random = random;
  }
}
const urls = ['https://one.example/', 'https://two.example/', 'https://three.example/'];
for (let seed = 0; seed < 50; seed++) {
  const world = createWorld(seed);
  const towns = world.settle(urls);
  assert.deepEqual(towns.slice(0, -1), createWorld(seed).settle(urls.slice(0, -1)));
  for (const [i, { x, y, id }] of towns.entries()) {
    assert.equal(world.sample(x, y).id, id);
    for (const t of towns.slice(0, i)) assert.ok(Math.hypot(x - t.x, y - t.y) >= 56);
    for (let j = -8; j <= 8; j++)
      for (let k = -11; k <= 11; k++) assert.ok(world.sample(x + k, y + j).id >= 2);
  }
}
for (const vertical of [true, false]) {
  const chart = vertical ? createCanvas(110, 175) : createCanvas(218, 128);
  for (const count of [0, 1, 2, 3, 4, 7, 13, 30]) {
    const atlas = createAtlas(createCanvas, Array.from({ length: count }, (_, i) => 'site-' + i), 164);
    atlas.project({ width: chart.width, height: chart.height, vertical });
    const coords = atlas.points;
    assert.equal(coords.length, count);
    const fit = fitMap(coords, vertical);
    for (const [x, y] of coords) {
      assert.ok(Math.abs(x - 0.5) * fit.zoom <= 0.33);
      assert.ok(Math.abs(y - 0.5) * fit.zoom <= 0.33);
    }
    const zoomed = changeView(fit, 2, [0.6, 0.4], [0.6, 0.4]);
    assert.ok(Math.abs(zoomed.x + 0.1 / zoomed.zoom - (0.5 + 0.1 / fit.zoom)) < 1e-8);
    const far = changeView(zoomed, 0.001, [0.1, 0.7], [2.9, 0.5]);
    assert.ok(far.x < 0 && far.zoom === 1);
    const paint = (view) => {
      atlas.draw(chart.getContext('2d'), 0, 0, chart.width, chart.height, view);
      return chart.toBuffer('image/png');
    };
    const original = paint(fit);
    assert.ok(!original.equals(paint(far)));
    assert.ok(original.equals(paint(fit)));
  }
}
const api = 'https://example.org/api/playlist';
const online = defineCraftConfig({ site, music: { api }, scene: { pins: ['music'] } });
assert.ok(online.enabled.includes('music') && online.pins[0].id === 'music');
assert.ok(
  !defineCraftConfig({ site, music: { api }, features: { music: false } }).enabled.includes('music'),
);
assert.deepEqual(
  parsePlaylist({ data: { songs: [{ name: 'Lake', stream: '/a.ogg', singer: { name: 'A' } }] } }, api, {
    list: 'data.songs',
    title: 'name',
    src: 'stream',
    artist: 'singer.name',
  }),
  [{ title: 'Lake', artist: 'A', src: 'https://example.org/a.ogg' }],
);
assert.deepEqual(
  parsePlaylist(
    [
      { name: 'No', url: 'file:///tmp/a.mp3' },
      { name: 'No', url: 'javascript:void(0)' },
    ],
    api,
  ),
  [],
);
// The fixture never contacts a music provider or downloads media.
{
  const { document } = parseHTML(
    '<html><body><section id="music"><audio hidden></audio><div class="tracks"></div><b class="song"></b><small class="artist"></small><small class="audio-status"></small><button class="loop"></button><button class="reload-music"></button></section></body></html>',
  );
  const $ = (s) => document.querySelector(s);
  const audio = $('audio');
  const original = globalThis.fetch;
  let requests = 0,
    playing = false;
  Object.defineProperty(audio, 'paused', { get: () => !playing });
  audio.play = async () => {
    playing = true;
    audio.onplay();
  };
  audio.pause = () => {
    playing = false;
    audio.onpause();
  };
  globalThis.fetch = async (url) => {
    assert.equal(url, api);
    requests++;
    if (requests === 1) return new Response(null, { status: 503 });
    return Response.json({
      data: [
        { name: 'Lake', url: '/a.ogg' },
        { title: 'Wind', artist: 'Artist', src: 'b.mp3' },
      ],
    });
  };
  try {
    const load = attachPlayer($('#music'), online.options.music, () => {});
    assert.equal(requests, 0);
    await load();
    assert.match($('.audio-status').textContent, /失败/);
    await load(true);
    assert.equal(audio.src, 'https://example.org/a.ogg');
    assert.ok(!playing && !audio.hidden);
    $('.tracks button').click();
    assert.ok(playing);
    audio.onended();
    assert.equal(audio.src, 'https://example.org/api/b.mp3');
    await load();
    assert.equal(requests, 2);
    assert.equal($('.song').textContent, 'Wind');
    $('.tracks [aria-pressed=true]').click();
    assert.ok(!playing);
  } finally {
    globalThis.fetch = original;
  }
}

const manual = [{ name: 'Quartz', url: 'https://github.com/Lake/Quartz', icon: 'prism', shortName: '水晶' }];
let requestsMade = 0;
const github = async (url) => {
  requestsMade++;
  assert.equal(new URL(url).searchParams.get('sort'), 'pushed');
  return Response.json([
    { name: 'Fork', fork: true },
    { name: 'Old', archived: true },
    { name: 'Private', private: true },
    { name: 'Quartz' },
    { name: 'Lake' },
    { name: 'Forest' },
  ]);
};
assert.deepEqual(await resolveProjects(undefined, github), []);
assert.deepEqual(await resolveProjects({ github: 'Lake', items: manual }, github), manual);
assert.equal(requestsMade, 0);
const latest = await resolveProjects({ github: 'Lake', limit: 2, fallback: manual }, github);
assert.equal(requestsMade, 1);
assert.deepEqual(latest[0], manual[0]);
assert.deepEqual(
  latest.map((p) => p.name),
  ['Quartz', 'Lake'],
);
assert.equal(latest[1].url, 'https://github.com/Lake/Lake');
await assert.rejects(resolveProjects({ items: [{ name: 'invalid', url: 'javascript:void(0)' }] }));
await assert.rejects(resolveProjects({ github: 'invalid/name' }));
await assert.rejects(resolveProjects({ limit: -1 }));
await assert.rejects(resolveProjects({ interval: -1 }));
const configuredProjects = theme.projects.items ?? theme.projects.fallback;
assert.deepEqual(await resolveProjects({ items: configuredProjects }), configuredProjects);
const interrupted = new RackScroll(5, 6);
interrupted.tick(6, false, false);
interrupted.move(-1, false);
assert.equal(interrupted.tick(1, true, false), 1);
assert.equal(interrupted.tick(0.4, true, false), 0);
const slider = new RackScroll(5, 6);
assert.equal(slider.tick(7, true, false), 0);
assert.equal(slider.tick(7, false, true), 0);
assert.equal(slider.tick(6, false, false), 0);
assert.equal(slider.tick(0.475, false, false), 0.5);
assert.equal(slider.tick(0.475, false, false), 1);
slider.move(-1, false);
assert.equal(slider.tick(0.2, true, false), 0.5);
assert.equal(slider.tick(0.2, true, false), 0);
slider.move(-1, true);
assert.equal(slider.tick(0, true, true), 4);
slider.move(1, true);
assert.equal(slider.tick(0, true, true), 0);
for (const pair of [
  [3, 1],
  [5, 0],
]) {
  const still = new RackScroll(...pair);
  still.tick(8, false, false);
  assert.equal(still.tick(1, false, false), 0);
}
for (const night of [true, false]) {
  let marks = 0;
  inscription((x, y, w, h) => {
    marks++;
    assert.ok(x > 0 && y > 0 && x + w < 1 && y + h < 1);
  }, night);
  assert.ok(marks > 100);
}
const sceneOptions = theme.options;
const room = new Library(
  createCanvas,
  library.bindings,
  sceneOptions.enabled,
  theme.friends.map((friend) => friend.url),
  sceneOptions.components,
  sceneOptions.layout,
);
{
  const shifted = new Library(createCanvas, [], [], [], { projects: { offset: [2, 3] } },
    { rightWall: [4, 6], map: [-1, -2] });
  assert.deepEqual(shifted.offset('projects'), [6, 9]);
  assert.deepEqual(shifted.offset('map'), [3, 4]);
  for (const id of ['wall-light', 'notice']) assert.deepEqual(shifted.offset(id), [4, 6]);
  for (const id of ['shelf', 'table', 'book']) assert.deepEqual(shifted.offset(id), [0, 0]);
}
const firstAtlas = room.terrain();
const originalSize = room.mapSize;
room.mapSize = chartSize(720, 1280);
assert.equal(room.terrain(), firstAtlas);
room.mapSize = originalSize;
assert.equal(room.terrain(), firstAtlas);
room.switchable = sceneOptions.windows.length > 1;
// Exercise overflow independently of how many projects the author publishes.
room.projects = Array.from({ length: 5 }, (_, i) => ({ ...manual[0], name: 'Sample ' + i }));
const page = createCanvas(640, 360);
const ctx = page.getContext('2d');
for (const [w, h, ratio] of [
  [1280, 720, 1],
  [780, 1688, 2],
  [740, 500, 1],
  [844, 390, 1],
  [960, 640, 1],
  [1024, 440, 1],
  [1660, 1080, 1.5],
]) {
  const pose = deskPose(w, h, 1, 316, 270, { progress: 1, ratio });
  assert.equal(pose.ink, 1);
  const start = w / ratio <= 960 || h / ratio <= 480 ? pose.hinge : pose.hinge - pose.left;
  assert.ok(Math.abs(start + pose.hinge + pose.right - w) < 0.01);
  assert.ok(Math.abs(pose.cy - h / 2) < 0.01);
}
// Sample the actual scene, including the background camera zoom. Each leaf,
// the hinge and both cover edges must travel in one direction, even on 2K screens.
for (const [width, height, ratio] of [[1800, 1013, 1800 / 2560], [1280, 720, 1], [1266, 585, 1.5]]) {
  const surface = createCanvas(width, height).getContext('2d');
  const state = initial();
  const sample = (progress, returning) => {
    room.draw(surface, state, width, height, names, { source: 'desk', progress, ratio, returning });
    const { left, right, height: h, hinge, rim } = room.desk;
    return [left, right, h, hinge, hinge - left - 14 * rim, hinge + right + 14 * rim];
  };
  const frames = Array.from({ length: 13 }, (_, i) => sample(i / 12, false));
  for (const [i, frame] of frames.entries()) {
    if (!i) continue;
    frame.forEach((v, axis) => {
      const delta = v - frames[i - 1][axis];
      assert.ok(delta * (frames.at(-1)[axis] - frames[0][axis]) >= -1e-6, 'desk book reversed mid-flight');
    });
  }
  assert.deepEqual(sample(0.5, true), frames[6]);
}
// Animation and interactive surfaces use logical dimensions, including when
// the canvas is downsampled for large displays.
for (const [w, h] of [[844, 390], [1920, 1080], [3440, 1440], [3840, 2160]]) {
  const chart = chartSize(w, h);
  for (const ratio of [0.5, 1, 2]) {
    const book = bookSize(w * ratio, h * ratio, ratio);
    for (const [width, height] of [[chart.width, chart.height], [book.targetW / ratio, book.targetH / ratio]]) {
      assert.ok(width >= w * 0.89 && width <= w * 0.98);
      assert.ok(height >= h * 0.89 && height <= h * 0.97);
    }
  }
}
const caps = defineCraftConfig({ site, reader: { maxWidth: 1111, maxHeight: 777 } });
assert.equal(caps.style['--reader-width'], '1111px');
assert.equal(caps.style['--reader-height'], '777px');
assert.equal(defineCraftConfig({ site }).style['--reader-width'], undefined);

// A wider reader and unequal cover padding must not shift the crease on return.
for (const [list, post, listCover, postCover] of [[1176, 1480, 1200, 1500], [804, 916, 828, 936], [795, 799, 819, 819]]) {
  const open = turnAxis(list, post, listCover, postCover, false);
  const back = turnAxis(post, list, postCover, listCover, true);
  assert.equal(open.fold, list);
  assert.equal(back.fold, open.fold);
  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    const a = open.scale * (1 - t) + t;
    const b = back.scale * t + (1 - t);
    assert.ok(Math.abs(open.fit * a - back.fit * b) < 1e-6);
    const start = ((postCover - post) / 2 + open.inset) * a;
    const end = ((listCover - list) / 2 + back.inset) * b;
    assert.ok(Math.abs(start - end) < 1e-6);
  }
}
// The old face shrinks from bottom right to top left on all aspect ratios.
for (const [w, h] of [
  [800, 610],
  [740, 208],
  [520, 90],
  [280, 630],
]) {
  let area = w * h;
  const surface = createCanvas(w, h).getContext('2d');
  for (const t of [0.01, 0.24, 0.5, 0.76, 0.99]) {
    const { face, edge } = foldGeometry(w, h, t);
    assert.ok(face.some((p) => p.x === 0 && p.y === 0));
    assert.ok(!face.some((p) => p.x === w && p.y === h));
    assert.ok(edge.length > 2 && edge.every((p) => Number.isFinite(p.x + p.y)));
    const next = face.reduce((total, a, i) => {
      const b = face[(i + 1) % face.length];
      return total + (a.x * b.y - a.y * b.x) / 2;
    }, 0);
    assert.ok(next > 0 && next < area);
    area = next;
    assert.match(paintCurl(surface, w, h, t, false), /^polygon/);
    assert.match(paintCurl(surface, w, h, 1 - t, true), /^polygon/);
  }
  assert.equal(paintCurl(surface, w, h, 0, false), 'none');
  assert.equal(paintCurl(surface, w, h, 1, false), 'inset(100%)');
  assert.equal(paintCurl(surface, w, h, 1, false, true), 'none');
  assert.equal(paintCurl(surface, w, h, 0, false, true), 'inset(100%)');
}
{
  const move = cameraAxis();
  let x = 0;
  for (let i = 0; i < 75; i++) {
    const next = move(x, 100, 1 / 60, false);
    assert.ok(next >= x && next <= 100);
    x = next;
  }
  assert.equal(x, 100);
  assert.equal(move(x, 12, 1 / 60, true), 12);
  assert.ok(paperAngle(Math.PI / 2, 1, 1) > paperAngle(Math.PI / 2, 1, 0));
  const close = closeFlight({ source: 'desk' });
  flightFrame(close, 0, 1);
  const middle = flightFrame(close, 1050 * 0.45, 1);
  const left = deskPose(640, 360, 1, 316, 270, middle);
  const right = deskPose(640, 360, 1, 316, 270, { progress: 0.55, ratio: 1 });
  assert.deepEqual(left.turns, right.turns);
}
// Reversals preserve the displayed pose across different in/out speeds.
for (const source of ['desk', 'shelf', 'map', 'letter']) {
  for (const speed of [0.25, 1, 4]) {
    const trip = { source };
    flightFrame(trip, 0, 1, speed);
    const now = 500 / speed;
    const mid = flightFrame(trip, now, 1, speed).progress;
    reverseFlight(trip);
    assert.equal(flightFrame(trip, now, 1, speed).progress, mid);
    const next = now + 80 / speed;
    const back = flightFrame(trip, next, 1, speed).progress;
    assert.ok(back > 0 && back < mid);
    reverseFlight(trip);
    assert.equal(flightFrame(trip, next, 1, speed).progress, back);
    assert.ok(flightFrame(trip, next + 10 / speed, 1, speed).progress > back);
    assert.equal(flightFrame(trip, next + 1300 / speed, 1, speed), undefined);
  }
  const trip = { source };
  reverseFlight(trip);
  assert.equal(flightFrame(trip, 0, 1), undefined);
}
// Idle turns use the same leaf and the same hinge as the first frame of a flight.
assert.deepEqual(deskIdle(4.3, { float: false, pageInterval: 0 }), { lift: 0, roll: 0, turn: 0 });
assert.ok(deskIdle(1).lift > deskIdle(3).lift);
assert.equal(deskIdle(3).turn, 0);
assert.equal(deskIdle(5.2).turn, 0);
assert.equal(deskIdle(4.3, { pageInterval: 0 }).turn, 0);
assert.ok(deskIdle(4.3, { float: false }).turn > 0);
for (const time of [3.9, 4.3, 4.7]) {
  const idle = deskIdle(time);
  assert.ok(idle.turn > 0 && idle.turn < 1);
  const rest = deskPose(640, 360, 1, 316, 270, undefined, idle);
  const start = deskPose(640, 360, 1, 316, 270, { progress: 0, ratio: 1 }, idle);
  assert.deepEqual(rest, start);
  const fan = deskPose(640, 360, 1, 316, 270, { progress: 0.55, ratio: 1 }, idle);
  assert.equal(Math.abs(fan.roll), 0);
  assert.ok(fan.idleTurn === 0 || fan.idleTurn === 1);
  assert.equal(fan.turns.filter(t => t > 0 && t < 1).length, 5);
  for (const night of [true, false]) drawDeskBook(ctx, rest, night, 0);
}
const mini = deskPose(640, 360, 1, 316, 270);
const half = deskPose(640, 360, 1, 316, 270, { ratio: 1, progress: 0.55 });
assert.ok(mini.turns.every((t) => t === 0));
assert.equal(half.turns.filter((t) => t > 0 && t < 1).length, 5);
assert.ok(Math.abs(half.turns[2] - 0.5) < 1e-6);
assert.equal(half.ink, 0);
assert.ok(deskPose(640, 360, 1, 316, 270, { ratio: 1, progress: 1 }).turns.every((t) => t === 1));
function paperBrightness(night, pose) {
  ctx.clearRect(0, 0, page.width, page.height);
  drawDeskBook(ctx, pose, night, 0);
  return brightness(page);
}
const lightBook = paperBrightness(false, mini);
const darkBook = paperBrightness(true, mini);
assert.ok(darkBook < lightBook * 0.6);
assert.equal(
  paperBrightness(true, deskPose(640, 360, 1, 316, 270, { progress: 0, ratio: 1 })),
  darkBook,
);
const playerRoom = new Library(createCanvas, library.bindings, [...online.enabled, 'projects']);
playerRoom.draw(
  createCanvas(1280, 720).getContext('2d'),
  { ...initial(), playing: true },
  1280,
  720,
  names,
);
assert.ok(playerRoom.hits.some((h) => h.id === 'music'));
assert.ok(!playerRoom.hits.some((h) => h.id === 'window'));
assert.deepEqual(playerRoom.projectSlots, []);
assert.deepEqual(playerRoom.projectArrows, []);
playerRoom.projects = room.projects.slice(0, 3);
playerRoom.draw(ctx, initial(), 640, 360, names);
assert.equal(playerRoom.projectSlots.length, 3);
assert.deepEqual(playerRoom.projectArrows, []);
playerRoom.projects = room.projects.slice(0, 4);
playerRoom.draw(ctx, initial(), 640, 360, names);
assert.equal(playerRoom.projectSlots.length, 3);
assert.equal(playerRoom.projectArrows.length, 2);
for (const [width, height, pan] of [
  [1280, 720, 0],
  [390, 844, 220],
]) {
  const surface = createCanvas(width, height);
  for (const mx of [-1, 0, 1]) {
    room.draw(surface.getContext('2d'), { ...initial(), mx, pan }, width, height, names);
    const chart = room.hits.find((h) => h.id === 'map'),
      sign = room.hits.find((h) => h.id === 'notice');
    assert.equal(room.projectSlots.length, 3);
    assert.ok(chart.y + chart.h < sign.y);
    const [prev, next] = room.projectArrows;
    assert.ok(prev.x + prev.w <= room.projectSlots[0].x);
    assert.ok(next.x >= room.projectSlots[2].x + room.projectSlots[2].w);
    assert.ok(prev.x >= 0 && next.x + next.w <= width);
    for (const slot of room.projectSlots) {
      assert.ok(slot.x >= 0 && slot.x + slot.w <= width && slot.y + slot.h < chart.y);
    }
  }
}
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
    assert.equal(
      room.hits.some((h) => h.id === 'music'),
      sceneOptions.enabled.includes('music'),
    );
    assert.ok(!room.hits.some((h) => h.id === 'lamp' || h.id === 'quill'));
    for (const id of [
      'letter',
      'compass',
      'clock',
      'pot',
      'cat',
      'search',
      'notice',
      ...(room.switchable ? ['window'] : []),
    ]) {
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
function brightness(canvas) {
  const { width, height } = canvas;
  const { data } = canvas.getContext('2d').getImageData(0, 0, width, height);
  let sum = 0;
  for (let i = 0; i < data.length; i += 4)
    sum += data[i] * 0.21 + data[i + 1] * 0.72 + data[i + 2] * 0.07;
  return sum / (width * height);
}
for (const source of [html, ...process.argv.slice(2).map(read)]) {
  const { document, Event } = parseHTML(source);
  const $ = (s) => document.querySelector(s);
  const canvas = $('#world');
  const shell = $('.room');
  // Use the actual room markup, including the header and full footer. Never
  // duplicate the fixed controls, hidden panels or IDs in the departing page.
  for (const [id, body, expected] of [
    ['reading', 'article', ['.binding .panel-title', '.chapter-nav', '.turn span', '.turn .page-arrow']],
    [
      'listing',
      '.titles',
      ['.chapter-heading', '.index-leaf', '.pagination span', '.pagination .page-arrow'],
    ],
  ]) {
    const paper = $('.paper').cloneNode(true);
    const section = paper.querySelector('#' + id);
    section.hidden = false;
    const content = section.querySelector(body);
    content.innerHTML = '<b id="example">Previous</b>';
    const leaf = departingPage(paper, section, content);
    assert.equal(leaf.getAttribute('aria-hidden'), 'true');
    assert.ok(leaf.inert);
    assert.ok(!leaf.querySelector('[id], .binding button, [data-component]'));
    assert.equal(leaf.querySelectorAll('section').length, 1);
    assert.equal(leaf.querySelector(body).textContent, 'Previous');
    for (const selector of expected) assert.ok(leaf.querySelector(selector), selector);
  }
  const loadingCanvas = $('#generation canvas');
  assert.ok(shell.hasAttribute('inert') && loadingCanvas.hidden);
  assert.ok(!$('.shelf-signs button:not([hidden])'));
  const splash = createCanvas(1280, 720);
  loadingCanvas.getContext = () => splash.getContext('2d');
  assert.ok(!$('.slot'));
  assert.deepEqual(
    [...document.querySelectorAll('header nav > *')].map((el) => el.dataset.act),
    ['lamp', 'full', 'language', 'tilt'],
  );
  assert.ok(!$('#tips, [data-act=help], button.logo, .logo[data-act], header a'));
  assert.equal(!!$('.logo svg'), theme.site.logo);
  assert.equal($('.logo span').textContent.trim(), theme.site.title);
  const pins = [...document.querySelectorAll('.pin')];
  const pinsHidden = () => pins.every((el) => el.hidden);
  assert.ok(pins.length > 0);
  const linkItems = [...document.querySelectorAll('.link-item')];
  assert.deepEqual(
    linkItems.map((a) => a.textContent.trim()),
    theme.navigation.map((link) => link.name),
  );
  assert.ok(
    linkItems.some((a) => a.textContent.trim() === 'GitHub') &&
      linkItems.some((a) => a.textContent.trim() === 'RSS'),
  );
  assert.ok(!linkItems.some((a) => a.textContent.trim() === '个人主页'));
  for (const [i, link] of theme.navigation.entries()) {
    const a = linkItems[i];
    assert.equal(
      new URL(a.getAttribute('href'), theme.site.url).href,
      new URL(link.url, theme.site.url).href,
    );
    assert.ok(a.querySelector('svg') && !a.hasAttribute('data-act'));
  }
  const buffer = createCanvas(1280, 720);
  const create = document.createElement.bind(document);
  document.createElement = (tag) => (tag === 'canvas' ? createCanvas(1, 1) : create(tag));
  canvas.getContext = () => buffer.getContext('2d');
  // Model a toolbar above the rack at the default 1280 × 720 viewport.
  Object.defineProperties($('header'), { offsetLeft: { value: 26 }, offsetTop: { value: 16 } });
  Object.defineProperties($('header nav'), {
    offsetLeft: { value: 1040 }, offsetTop: { value: 0 }, offsetHeight: { value: 42 },
  });
  let layoutWidth = 0;
  Object.defineProperties(canvas, {
    clientWidth: { get: () => layoutWidth },
    clientHeight: { value: 720 },
  });
  canvas.setPointerCapture = () => {};
  let raf;
  let timeOffset = 1300;
  const frame = (t) => raf(t + timeOffset);
  const storage = new Map();
  let permission = 'denied',
    asked = 0,
    direction;
  const previousView = sceneOptions.windows[0];
  const session = new Map([['craft:window:/', previousView]]);
  const dlg = $('dialog');
  dlg.showModal = () => {
    if ($('.room').classList.contains('approaching')) assert.ok(dlg.classList.contains('arrived'));
    dlg.open = true;
  };
  dlg.close = () => {
    dlg.open = false;
    dlg.dispatchEvent(new Event('close'));
  };
  let reduced = source !== html;
  const resize = [];
  const reads = [];
  document.addEventListener('craft:read', (e) => reads.push(e.detail.url));
  const env = {
    document,
    CustomEvent: document.defaultView.CustomEvent,
    window: {
      isSecureContext: true,
      navigator: { maxTouchPoints: 1 },
      screen: { orientation: { angle: 0 } },
      DeviceOrientationEvent: {
        requestPermission: async () => {
          asked++;
          return permission;
        },
      },
      removeEventListener(event) {
        if (event === 'deviceorientation') direction = undefined;
      },
      addEventListener(event, handler) {
        if (event === 'deviceorientation') direction = handler;
        if (event === 'resize') resize.push(handler);
      },
      setTimeout,
    },
    DOMParser,
    innerWidth: 1280,
    innerHeight: 720,
    devicePixelRatio: 1,
    sessionStorage: { getItem: (k) => session.get(k) ?? null, setItem: (k, v) => session.set(k, v) },
    localStorage: { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v) },
    matchMedia: () => ({
      get matches() {
        return reduced;
      },
    }),
    requestAnimationFrame: (fn) => (raf = fn),
    location: new URL('http://localhost/'),
    fetch: async (url) => {
      assert.ok(url.endsWith('/reader.json'), 'Use just the article body inside the room');
      return new Response(read('dist' + decodeURIComponent(url)));
    },
  };
  let readyFont;
  if (!reduced)
    document.fonts = { load: () => new Promise((resolve) => { readyFont = resolve; }) };
  const module = $('script[type=module]');
  const script = module.getAttribute('src')
    ? read('dist' + module.getAttribute('src'))
    : module.textContent;
  new Function(...Object.keys(env), script)(...Object.values(env));
  raf(40);
  assert.ok(shell.hasAttribute('inert') && loadingCanvas.hidden);
  layoutWidth = 1280;
  if (!reduced) {
    raf(100);
    raf(270);
    assert.ok(shell.hasAttribute('inert') && loadingCanvas.hidden);
    raf(300);
    assert.ok(shell.hasAttribute('inert') && !loadingCanvas.hidden);
    const start = splash.toBuffer('image/png');
    layoutWidth = 420;
    raf(600);
    const progress = Number($('#generation').getAttribute('aria-valuenow'));
    assert.ok(progress > 0 && progress < 100);
    assert.equal(loadingCanvas.width, 420);
    assert.equal(canvas.width, 420);
    assert.ok(!start.equals(splash.toBuffer('image/png')));
    layoutWidth = 1280;
    raf(630);
    assert.equal(loadingCanvas.width, 1280);
    assert.ok(shell.hasAttribute('inert'));
    readyFont();
    await Promise.resolve();
    raf(646);
    assert.ok(!shell.hasAttribute('inert') && !$('#generation'));
    assert.ok($('.pin:not([hidden])').style.transform);
    assert.ok($('.shelf-signs button').style.transform);
    reduced = true;
  }
  frame(100);
  assert.ok(!shell.hasAttribute('inert') && !$('#generation'));
  assert.equal(document.querySelectorAll('canvas').length, 1);
  const language = $('header [data-act=language]');
  const original = $('#books').textContent;
  language.click();
  assert.equal(document.documentElement.lang, 'en');
  assert.equal(storage.get('craft:language'), 'en');
  assert.equal($('.shelf-signs button').textContent.trim(), 'Categories');
  assert.equal($('.pin[data-act=book]').textContent.trim(), 'Latest posts');
  assert.equal($('.rotate-hint strong').textContent.trim(), 'Best in landscape');
  assert.equal($('.rotate-hint span').textContent.trim(), 'Rotate 90° left');
  // Ending the nested phone animation must not cut the overall hint short.
  const hint = $('.rotate-hint');
  hint.querySelector('.phone').dispatchEvent(new Event('animationend', { bubbles: true }));
  assert.ok($('.rotate-hint'));
  hint.dispatchEvent(new Event('animationcancel'));
  assert.ok(!$('.rotate-hint'));
  assert.equal($('.next-post').textContent.trim(), 'Next');
  for (const arrow of ['.prev-page', '.next-page', '.prev-post', '.next-post'])
    assert.ok($(arrow + ' svg.page-arrow'));
  assert.equal($('.filters input').getAttribute('placeholder'), 'Search titles, tags or summaries…');
  assert.equal($('.fit-map').textContent.trim(), 'Fit');
  assert.equal($('.home-base').title, 'Close map');
  assert.equal($('#index-label').textContent.trim(), 'Post index');
  assert.equal($('header nav').getAttribute('aria-label'), 'Site tools');
  assert.equal(shell.getAttribute('aria-label'), theme.site.title);
  assert.equal($('#books').textContent, original);
  language.click();
  assert.equal(storage.get('craft:language'), 'zh-CN');
  assert.equal($('.home-base').title, '关闭地图');
  assert.equal($('#index-label').textContent.trim(), '文章索引');
  assert.equal($('header nav').getAttribute('aria-label'), '站点工具');
  assert.equal($('.shelf-signs button').textContent.trim(), '文章分类');
  assert.equal($('.pin[data-act=book]').textContent.trim(), '最新文章');
  const frames = [...document.querySelectorAll('.project-rack a')];
  assert.ok(frames.length);
  const scrollable = frames.length > 3;
  const firstSlots = frames.slice(0, 3).map((_, i) => i);
  const visibleProjects = () =>
    frames
      .filter((a) => !a.hidden)
      .sort((a, b) => parseFloat(a.style.transform.slice(10)) - parseFloat(b.style.transform.slice(10)))
      .map((a) => frames.indexOf(a));
  assert.deepEqual(visibleProjects(), firstSlots);
  for (const selector of ['.rack-prev', '.rack-next'])
    assert.equal($(selector)?.hidden, scrollable ? false : undefined);
  for (const frame of frames) {
    assert.ok(frame.dataset.label && frame.dataset.icon);
    assert.ok(frame.href.startsWith('https://github.com/txgde-space/'));
    assert.equal(frame.target, '_blank');
    if (!frame.hidden) assert.match(frame.style.transform, /translate/);
    assert.ok(frame.querySelector('b').textContent.includes(frame.href.split('/').at(-1)));
  }
  const flush = () => new Promise((r) => setImmediate(r));
  const click = async (selector) => {
    $(selector).click();
    await flush();
  };
  if (scrollable) {
    await click('.rack-prev');
    frame(130);
    assert.deepEqual(visibleProjects(), [frames.length - 1, 0, 1]);
    await click('.rack-next');
    frame(160);
    assert.deepEqual(visibleProjects(), firstSlots);
  }
  const items = () => Array.from(document.querySelectorAll('.item'), (b) => Number(b.dataset.read));
  function checkNeighbors(list, position) {
    assert.equal($('.headline').textContent, entries[list[position]].title);
    assert.equal($('.turn span').textContent, position + 1 + ' / ' + list.length);
    for (const [selector, offset] of [
      ['.prev-post', -1],
      ['.next-post', 1],
    ]) {
      const target = entries[list[position + offset]];
      const button = $(selector);
      assert.equal(button.disabled, !target);
      assert.equal(button.getAttribute('data-preview'), target?.title ?? null);
      if (target) assert.ok(button.getAttribute('aria-label').endsWith(target.title));
      else assert.equal(button.onclick, null);
    }
  }
  const byGroup = (label) =>
    [...document.querySelectorAll('.chapters button')].find(
      (b) => b.querySelector('span').textContent === label,
    );
  const shelfPose = () =>
    [...document.querySelectorAll('.shelf-signs button')].map((el) =>
      el.hidden ? 'offscreen' : el.style.transform,
    );
  const initialPose = shelfPose();
  async function useProp(id) {
    const hit = room.hits.find((h) => h.id === id);
    assert.ok(hit);
    const ev = { clientX: hit.x + hit.w / 2, clientY: hit.y + hit.h / 2, pointerId: 1, button: 0 };
    canvas.onpointerdown(ev);
    canvas.onpointerup(ev);
    await flush();
  }
  let now = 160;
  function checkOverview() {
    frame((now += 48));
    assert.ok($('.overview').hidden);
    assert.deepEqual(shelfPose(), initialPose);
  }
  const firstView = canvas.dataset.scenery;
  assert.ok(sceneOptions.windows.includes(firstView));
  if (room.switchable) {
    assert.notEqual(firstView, previousView);
    const seen = new Set();
    for (let i = 0; i < sceneOptions.windows.length; i++) {
      await useProp('window');
      const id = canvas.dataset.scenery;
      assert.equal(session.get('craft:window:/'), id);
      assert.equal($('.toast').textContent, scenery[id].title);
      assert.ok($('.toast').classList.contains('scene-hint'));
      seen.add(id);
    }
    assert.equal(seen.size, sceneOptions.windows.length);
    assert.equal(canvas.dataset.scenery, firstView);
    assert.ok(!dlg.open);
  }
  const projectPin = $('.pin[data-act=projects]');
  assert.ok(!projectPin.hidden);
  assert.equal(projectPin.textContent.trim(), '项目展示');
  const originOf = (node) => node.style.transform.match(/-?[\d.]+(?=px)/g).map(Number);
  const firstControl = scrollable ? $('.rack-prev') : frames[0];
  assert.ok(!projectPin.classList.contains('beside'));
  const [px, py] = originOf(projectPin);
  assert.ok(py + 12 <= originOf(firstControl)[1]);
  assert.ok(py - 34 > 16 + 42 || px + 50 < 26 + 1040);
  await click('.pin[data-act=projects]');
  frame((now += 48));
  assert.equal(shell.dataset.focus, 'projects');
  assert.ok(!dlg.open && !projectPin.hidden && !$('.overview').hidden);
  assert.ok(!projectPin.classList.contains('beside'));
  assert.ok(originOf(projectPin)[1] + 12 <= originOf(firstControl)[1]);
  const detail = $('[data-focus-panel=projects]');
  assert.ok(!detail.hidden && (!scrollable || !$('.rack-next').hidden));
  const rackPose = () => frames.map((a) => a.style.transform);
  const focusedRack = rackPose();
  const centers = firstSlots.map((i) => {
    const [x, y] = frames[i].style.transform.match(/-?[\d.]+(?=px)/g).map(Number);
    assert.ok(y > 0);
    return x + parseFloat(frames[i].style.width) / 2;
  });
  assert.ok(Math.abs((centers[0] + centers.at(-1)) / 2 - 640) < 1);
  await click('[data-focus-panel=projects]');
  assert.equal(dlg.dataset.view, 'projects');
  assert.equal($('#panel-title').textContent, '项目展示');
  assert.deepEqual(
    [...document.querySelectorAll('#projects a')].map((a) => a.href),
    frames.map((a) => a.href),
  );
  await click('.close');
  frame((now += 48));
  assert.deepEqual(rackPose(), focusedRack);
  assert.ok(!detail.hidden);
  await click('.overview');
  checkOverview();
  assert.ok(detail.hidden);
  assert.equal(names.length, 3);
  function escape(repeat = false) {
    const event = Object.assign(new Event('keydown', { cancelable: true }), { key: 'Escape', repeat });
    document.dispatchEvent(event);
    assert.ok(event.defaultPrevented);
  }
  function checkShelf(row, width = 1280) {
    assert.ok(!dlg.open && !shell.classList.contains('approaching'));
    assert.equal(shell.dataset.focus, 'shelf');
    assert.deepEqual(
      pins.filter((p) => !p.hidden).map((p) => p.dataset.act),
      ['shelf'],
    );
    assert.ok(!$('.overview').hidden && !$('.shelf-index').hidden);
    const sign = document.querySelectorAll('.shelf-signs button')[row === 'all' ? 1 : row];
    assert.ok(!sign.hidden);
    const [x, y] = sign.style.transform.match(/-?[\d.]+(?=px)/g).map(Number);
    const unit = parseFloat(sign.style.width) / 61;
    assert.ok(Math.abs(x - width / 2) < 1);
    // The middle plaque sits 20 units below the case centre. Each row has 24 units below its centre.
    assert.ok(Math.abs(y - 360 - (row === 'all' ? 20 : 24) * unit) < 1);
    if (row === 'all') {
      assert.ok(shelfPose().every((p) => p !== 'offscreen'));
      assert.ok(223 * unit < 720 && 177 * unit < width);
    } else assert.ok(138 * unit < width);
    return { x, y, unit };
  }
  await click('.pin[data-act=shelf]');
  frame((now += 48));
  checkShelf('all');
  await click('.shelf-signs [data-act=row0]');
  frame((now += 48));
  checkShelf(0);
  await click('.shelf-index');
  // A cold request starts the turn immediately and must still be cancellable.
  const pendingTitle = $('.item');
  pendingTitle.click();
  if (reduced || $('#local-pages')) {
    assert.equal(dlg.dataset.view, 'listing');
    assert.equal(pendingTitle.getAttribute('aria-busy'), 'true');
  } else {
    assert.equal(dlg.dataset.view, 'reading');
    assert.ok($('#reading article p[aria-busy]'));
  }
  const beforeCancel = reads.length;
  escape();
  await flush();
  assert.equal(pendingTitle.getAttribute('aria-busy'), null);
  assert.equal(reads.length, beforeCancel);
  assert.ok(dlg.open && dlg.dataset.view === 'listing');
  await click('.item');
  assert.equal(dlg.dataset.view, 'reading');
  escape();
  escape(true);
  assert.ok(dlg.open && dlg.dataset.view === 'listing');
  escape();
  frame((now += 48));
  checkShelf(0);
  escape();
  frame((now += 48));
  checkShelf('all');
  escape();
  frame((now += 48));
  checkOverview();
  for (const [row, groups] of library.all.entries()) {
    await click('.shelf-signs [data-act=row' + row + ']');
    frame((now += 48));
    checkShelf(row);
    await click('.shelf-index');
    assert.ok(dlg.open);
    assert.equal($('.tabs [aria-pressed=true]').dataset.index, String(row));
    assert.equal(document.querySelectorAll('.chapters button').length, groups.length + 1);
    for (const { label, items } of groups)
      assert.equal(byGroup(label).querySelector('b').textContent, String(items.length));
    await click('.close');
    frame((now += 48));
    checkShelf(row);
  }
  await click('.pin[data-act=shelf]');
  frame((now += 48));
  checkShelf('all');
  await click('.overview');
  checkOverview();
  room.draw(buffer.getContext('2d'), initial(), 1280, 720, names);
  await useProp('archive');
  assert.ok(dlg.open && dlg.dataset.view === 'listing');
  assert.equal($('.tabs [aria-pressed=true]').dataset.index, '2');
  assert.equal($('.chapters button[data-group="0"] span').textContent, library.all[2][0].label);
  await click('.close');
  frame((now += 48));
  await click('.shelf-signs [data-act=row2]');
  frame((now += 48));
  checkShelf(2);
  await click('.shelf-signs [data-act=row1]');
  frame((now += 48));
  checkShelf(1);
  layoutWidth = 360;
  resize.forEach((handler) => handler());
  frame((now += 48));
  const focused = checkShelf(1, layoutWidth);
  const slot = room.spines.find((s) => library.bindings[s.id].row === 1);
  const spineTap = {
    clientX: focused.x + (slot.x + slot.w / 2 - 91.5) * focused.unit,
    clientY: focused.y + (slot.y + slot.h / 2 - 173) * focused.unit,
    button: 0,
    pointerId: 8,
  };
  canvas.onpointerdown(spineTap);
  canvas.onpointerup(spineTap);
  assert.ok(dlg.open);
  assert.equal($('.chapter-heading h2').textContent, library.bindings[slot.id].label);
  await click('.close');
  frame((now += 48));
  checkShelf(1, layoutWidth);
  await click('.overview');
  layoutWidth = 1280;
  resize.forEach((handler) => handler());
  checkOverview();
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
    checkNeighbors(group.items, 0);
    assert.ok($('article .prose'));
    if (group.items.length > 1) {
      await click('.next-post');
      checkNeighbors(group.items, 1);
      await click('.prev-post');
      checkNeighbors(group.items, 0);
    }
    await click('.back');
    assert.equal($('.chapter-heading h2').textContent, group.label);
    const pose = shelfPose();
    assert.notDeepEqual(pose, initialPose);
    // The shelf sign moves with the selected book, not just with its row.
    const [x, y] = pose[group.row].match(/-?[\d.]+(?=px)/g).map(Number);
    const slot = room.spines[hit.id];
    const unit =
      parseFloat(document.querySelectorAll('.shelf-signs button')[group.row].style.width) / 61;
    // The leftmost columns share the wall's camera limit.
    const center = Math.max(slot.x + slot.w / 2, 640 / unit - 80);
    assert.ok(Math.abs(x + (center - 91.5) * unit - 640) < 1);
    assert.ok(Math.abs(y + (slot.y + slot.h / 2 - 112 - group.row * 61) * unit - 360) < 1);
    await click('.close');
    checkOverview();
  }
  await useProp('book');
  assert.equal($('.chapter-heading h2').textContent, '最新文章');
  await click('.item');
  if (source === html) {
    assert.equal(decodeURIComponent(new URL(reads.at(-1)).pathname), decodeURIComponent(entries[0].url));
  } else assert.equal(reads.length, 0);
  const allPosts = entries.map((_, i) => i);
  checkNeighbors(allPosts, 0);
  const credit = $('#reading .post-license');
  assert.equal(!!credit, !!theme.license?.enable);
  if (credit) {
    assert.equal(credit.querySelector('dd').textContent, entries[0].title);
    assert.equal(credit.querySelector('a[rel=bookmark]').getAttribute('href'), new URL(entries[0].url, theme.site.url).href);
    assert.equal(credit.querySelector('a[rel~=license]').textContent.trim(), theme.license.name);
  }
  const sections = [...document.querySelectorAll('#reading article .prose :is(h1,h2,h3,h4,h5,h6)')];
  const links = [...document.querySelectorAll('.chapter-links button')];
  assert.ok(sections.length > 1);
  assert.deepEqual(
    links.slice(1).map((el) => el.textContent),
    sections.map((el) => el.textContent.trim()),
  );
  let scrolled;
  sections.forEach((heading, i) => {
    heading.scrollIntoView = () => {
      scrolled = i;
    };
  });
  assert.ok(!$('.binding .outline-toggle'));
  assert.ok($('.reading-spread .outline-toggle svg.page-arrow'));
  assert.equal($('.outline-toggle').getAttribute('aria-label'), '收起目录');
  assert.equal($('.outline-toggle').getAttribute('aria-expanded'), 'true');
  await click('.outline-toggle');
  assert.equal($('.outline-toggle').getAttribute('aria-label'), '展开目录');
  assert.ok($('.outline-toggle svg.page-arrow'));
  assert.ok($('.chapter-nav').inert);
  assert.equal(storage.get('craft:outline'), '0');
  layoutWidth = 800;
  resize.forEach((handler) => handler());
  await click('.outline-toggle');
  escape();
  assert.equal($('.outline-toggle').getAttribute('aria-expanded'), 'false');
  assert.equal(dlg.dataset.view, 'reading');
  await click('.outline-toggle');
  assert.equal($('.outline-toggle').getAttribute('aria-expanded'), 'true');
  links[2].click();
  assert.equal(scrolled, 1);
  assert.equal($('.outline-toggle').getAttribute('aria-expanded'), 'false');
  assert.equal(links[2].getAttribute('aria-current'), 'location');
  assert.equal(links.filter((el) => el.hasAttribute('aria-current')).length, 1);
  layoutWidth = 1280;
  resize.forEach((handler) => handler());
  assert.ok($('.chapter-nav').inert);
  await click('.outline-toggle');
  assert.equal(storage.get('craft:outline'), '1');
  assert.ok(!$('.chapter-nav').inert);
  const page = $('article');
  Object.defineProperties(page, {
    clientHeight: { value: 300, configurable: true },
    scrollHeight: { value: 900, configurable: true },
  });
  sections.forEach((heading, i) => (heading.getBoundingClientRect = () => ({ top: i * 100 })));
  page.scrollTop = 50;
  page.dispatchEvent(new Event('scroll'));
  assert.equal(links[1].getAttribute('aria-current'), 'location');
  if (theme.options.reader.showProgress) {
    const progress = $('.turn .read-progress');
    assert.ok(!progress.hidden);
    for (const [top, expected] of [[0, '0%'], [300, '50%'], [600, '100%']]) {
      page.scrollTop = top;
      page.dispatchEvent(new Event('scroll'));
      assert.equal(progress.querySelector('b').textContent, expected);
      assert.equal(progress.style.getPropertyValue('--read'), expected);
    }
    page.scrollTo = ({ top }) => { page.scrollTop = top; };
    progress.click();
    assert.equal(page.scrollTop, 0);
    delete page.scrollTo;
  }
  delete page.clientHeight;
  delete page.scrollHeight;
  await click('.next-post');
  assert.ok($('.chapter-nav').hidden && $('.outline-toggle').hidden);
  checkNeighbors(allPosts, 1);
  for (let i = 2; i < allPosts.length; i++) {
    await click('.next-post');
    checkNeighbors(allPosts, i);
  }
  for (let i = allPosts.length - 2; i >= 0; i--) {
    await click('.prev-post');
    checkNeighbors(allPosts, i);
  }
  await click('.back');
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
  await click('.next-post');
  assert.equal($('.headline').textContent, entries[previous[1]].title);
  const readCount = reads.length;
  const previousPost = $('.headline').textContent;
  page.scrollTop = 32;
  document.dispatchEvent(Object.assign(new Event('keydown'), { ctrlKey: true, key: 'k' }));
  assert.ok(!$('.filters').hidden);
  await click('.item');
  escape();
  assert.ok(dlg.open && dlg.dataset.view === 'listing' && !$('.filters').hidden);
  const afterSearch = reads.length;
  assert.equal(afterSearch, readCount + Number(source === html));
  escape();
  assert.equal(dlg.dataset.view, 'reading');
  assert.equal($('.headline').textContent, previousPost);
  assert.equal(page.scrollTop, 32);
  assert.equal(reads.length, afterSearch);
  escape();
  assert.deepEqual(items(), previous);
  layoutWidth = 844;
  resize.forEach((fn) => fn());
  assert.ok(dlg.classList.contains('compact-book'));
  await click('.show-index');
  assert.equal($('.show-index').getAttribute('aria-expanded'), 'true');
  assert.ok($('.list-leaf').inert && !$('.index-leaf').inert);
  dlg.dispatchEvent(new Event('cancel', { cancelable: true }));
  assert.ok(dlg.open && !dlg.classList.contains('index-open'));
  await click('.show-index');
  await click('.index-shade');
  assert.ok(!dlg.classList.contains('index-open'));
  await click('.show-index');
  assert.ok(dlg.classList.contains('index-open'));
  await click('[data-index="1"]');
  byGroup('ns-3').click();
  await flush();
  assert.ok(!dlg.classList.contains('index-open'));
  assert.ok(!$('.list-leaf').inert && $('.index-leaf').inert);
  layoutWidth = 1280;
  resize.forEach((fn) => fn());
  assert.ok(!dlg.classList.contains('compact-book') && !$('.index-leaf').inert);
  assert.deepEqual(
    items(),
    entries.flatMap((p, i) => (p.tags.includes('ns-3') ? [i] : [])).slice(0, theme.options.perPage),
  );
  await click('.close');
  checkOverview();
  await useProp('search');
  $('input').value = 'broadcastMAC';
  $('input').oninput();
  assert.equal(items().length, 1);
  await click('.item');
  assert.ok($('article .prose pre'));
  checkNeighbors(items(), 0);
  assert.ok(!$('.save, .original, .read-tools, [data-act=chest]'));
  assert.ok(!sceneOptions.enabled.includes('chest'));
  await click('.back');
  assert.equal(items().length, 1);
  await click('.close');
  checkOverview();
  const mapLabel = 'Steves & Alexs';
  assert.equal($('.pin[data-act=map]').textContent.trim(), mapLabel);
  const mapHit = room.hits.find((hit) => hit.id === 'map');
  canvas.onpointermove({
    pointerType: 'mouse',
    pointerId: 1,
    clientX: mapHit.x + mapHit.w / 2,
    clientY: mapHit.y + mapHit.h / 2,
  });
  assert.equal($('.tooltip').textContent, mapLabel);
  canvas.onpointerleave();
  await useProp('map');
  assert.equal(dlg.dataset.view, 'friends');
  assert.equal($('#panel-title').textContent, mapLabel);
  assert.ok(!$('.exchange, #mail-template, [data-mail-link]'));
  assert.equal(document.querySelectorAll('.chart-nav button').length, 3);
  const ports = [...document.querySelectorAll('.port')];
  assert.deepEqual(
    ports.map((p) => p.href),
    friends.map((f) => f.url),
  );
  assert.ok(!$('.west, .east'));
  for (const [i, p] of ports.entries()) {
    assert.ok(!p.hidden && p.style.left && p.style.top && p.querySelector('img').src);
    assert.equal(p.querySelector('.legend b').textContent, friends[i].name + ' ↗');
    assert.equal(p.querySelector('.legend span').textContent, friends[i].description);
  }
  const chart = $('#friends');
  const spread = () =>
    Math.abs(parseFloat(ports[0].style.left) - parseFloat($('.home-base').style.left));
  const initialWidth = spread();
  assert.ok(initialWidth > 0);
  const ground = buffer.toBuffer('image/png');
  chart.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 600 });
  const wheel = new Event('wheel', { cancelable: true });
  Object.assign(wheel, { ctrlKey: true, deltaMode: 0, deltaY: -100, clientX: 320, clientY: 360 });
  chart.dispatchEvent(wheel);
  assert.ok(wheel.defaultPrevented && spread() > initialWidth);
  assert.ok(!ground.equals(buffer.toBuffer('image/png')));
  await click('.fit-map');
  assert.equal(spread(), initialWidth);
  const touch = (pointerId, clientX) => ({ pointerId, clientX, clientY: 300, button: 0, target: chart });
  chart.onpointerdown(touch(1, 400));
  chart.onpointerdown(touch(2, 600));
  chart.onpointermove(touch(2, 800));
  assert.ok(Math.abs(spread() - 2 * initialWidth) < 0.01);
  chart.onpointerup(touch(2, 800));
  const beforeDrag = ports[0].style.left;
  chart.onpointermove(touch(1, 350));
  assert.notEqual(ports[0].style.left, beforeDrag);
  chart.onpointerup(touch(1, 350));
  assert.ok(!ground.equals(buffer.toBuffer('image/png')));
  await click('.fit-map');
  assert.equal(spread(), initialWidth);
  await click('.zoom-out');
  assert.ok(spread() < initialWidth);
  await click('.zoom-in');
  await click('.fit-map');
  assert.equal($('.home-base b').textContent, theme.site.title);
  assert.ok($('.home-base img').src);
  assert.equal($('.home-base img').getAttribute('loading'), 'lazy');
  assert.ok(ports.every((p) => p.hidden || p.style.left !== '50%'));
  await click('.home-base');
  assert.equal(dlg.open, false);
  checkOverview();
  for (const target of ['.close', 'dialog']) {
    checkOverview();
    await useProp('map');
    assert.notDeepEqual(shelfPose(), initialPose);
    await click(target);
    checkOverview();
  }
  const lastPost = entries.find((item) => item.url === JSON.parse(storage.get('craft:recent'))[0]);
  await useProp('compass');
  assert.equal(dlg.dataset.view, 'compass');
  assert.equal($('#panel-title').textContent, '关于我');
  assert.equal($('#compass nav, #compass a'), null);
  assert.equal($('#compass p').textContent, theme.profile.bio ?? theme.site.description);
  assert.equal($('#compass small').dataset.count, String(entries.length));
  assert.equal($('#compass small').dataset.tags, String(new Set(entries.flatMap((p) => p.tags)).size));
  assert.equal($('#compass h2').textContent, theme.profile.name);
  assert.equal($('#compass img').getAttribute('loading'), 'lazy');
  await click('.close');
  checkOverview();
  const clock = room.hits.find((h) => h.id === 'clock');
  canvas.onpointermove({
    pointerType: 'mouse',
    pointerId: 1,
    clientX: clock.x + clock.w / 2,
    clientY: clock.y + clock.h / 2,
  });
  assert.equal($('.tooltip b').textContent, '阅读足迹');
  assert.match($('.tooltip small').textContent, /^本地时间 [0-2]\d:[0-5]\d$/);
  canvas.onpointerleave();
  await useProp('clock');
  assert.equal($('.item b').textContent, lastPost.title);
  await click('.clear-history');
  assert.equal(items().length, 0);
  assert.equal(storage.get('craft:recent'), '[]');
  await click('.close');
  await useProp('notice');
  assert.equal(dlg.dataset.view, 'notice');
  assert.equal($('#panel-title').textContent, '站点信息');
  assert.match($('#notice [data-time]').textContent, /^\d{2}:\d{2}:\d{2}$/);
  assert.equal($('#notice time').getAttribute('datetime'), theme.siteInfo.since);
  assert.equal($('#notice .craft-credits').textContent.trim(), 'Powered by Astro & AstroCraft');
  assert.deepEqual(
    [...document.querySelectorAll('#notice .craft-credits a')].map((a) => [
      a.textContent,
      a.getAttribute('href'),
    ]),
    [
      ['Astro', 'https://astro.build/'],
      ['AstroCraft', 'https://github.com/txgde-space/astro-craft'],
    ],
  );
  assert.deepEqual(
    [...document.querySelectorAll('#notice nav a')].map((a) => a.getAttribute('href')),
    theme.footer.records.map((r) => r.url),
  );
  assert.ok($('#busuanzi_value_site_uv') && $('#busuanzi_value_site_pv'));
  assert.ok(!$('#notice .offline').hidden);
  await click('.close');
  checkOverview();
  await useProp('letter');
  assert.equal(dlg.dataset.view, 'letter');
  assert.equal($('#panel-title').textContent, '交换友链指南');
  assert.equal($('#letter').dataset.url, theme.letter.url);
  for (const selector of ['#letter article', '#notice']) {
    const footer = $(selector + ' .craft-footer');
    assert.ok(footer.textContent.includes(theme.footer.copyright));
    assert.deepEqual(
      [...footer.querySelectorAll('a')].map((a) => new URL(a.getAttribute('href'), theme.site.url).href),
      [...theme.footer.links, ...theme.footer.records, ...theme.footer.poweredBy].map(
        (link) => new URL(link.url, theme.site.url).href,
      ),
    );
  }
  assert.match($('#letter .prose').textContent, /tongxuguang23@icloud.com/);
  assert.ok(!$('#letter a[href^="mailto:"]'));
  assert.ok(!$('#letter').hidden && $('#compass').hidden);
  await click('.close');
  assert.equal(Boolean($('#music')), sceneOptions.enabled.includes('music'));
  assert.ok(!$('input[type=file]'));
  if (!sceneOptions.music.api) assert.ok(!$('[data-act=music]'));
  checkOverview();
  reduced = false;
  await useProp('book');
  frame(2100);
  frame(2450);
  assert.ok(dlg.inert && dlg.classList.contains('desk'));
  assert.equal($('.item b').textContent, entries[0].title);
  assert.ok(!dlg.open && $('.room').classList.contains('approaching'));
  document.dispatchEvent(Object.assign(new Event('keydown'), { key: 'Escape' }));
  frame(2550);
  assert.ok(dlg.inert && shell.classList.contains('approaching'));
  frame(3010);
  assert.ok(!dlg.inert && !dlg.classList.contains('desk'));
  assert.ok(!dlg.open && !$('.room').classList.contains('approaching'));
  await useProp('book');
  frame(3200);
  frame(3850);
  assert.equal(Number(dlg.style.getPropertyValue('--desk-ink')), 0);
  frame(3980);
  const ink = Number(dlg.style.getPropertyValue('--desk-ink'));
  assert.ok(ink > 0 && ink < 1);
  assert.match(dlg.style.getPropertyValue('--desk-projection'), /scale/);
  const projected = $('.item');
  frame(4100);
  const lastBook = brightness(buffer);
  frame(4200);
  assert.equal(projected, $('.item'));
  assert.ok(!dlg.inert && pinsHidden());
  assert.ok(Math.abs(lastBook - brightness(buffer)) < 1);
  assert.ok(dlg.open && dlg.classList.contains('arrived'));
  assert.equal($('.chapter-heading h2').textContent, '最新文章');
  const deskView = shelfPose();
  assert.notDeepEqual(deskView, initialPose);
  resize.forEach((fn) => fn());
  frame(4250);
  assert.deepEqual(shelfPose(), deskView);
  await click('.close');
  function checkReturn(start, from, duration) {
    assert.ok(pinsHidden());
    frame(start);
    assert.ok($('.overview').hidden);
    frame(start + 100);
    frame(start + 200);
    frame(start + 300);
    frame(start + 400);
    frame(start + duration - 40);
    assert.ok(pinsHidden());
    assert.notDeepEqual(shelfPose(), from);
    assert.notDeepEqual(shelfPose(), initialPose);
    for (let i = Math.ceil(duration / 100); i <= 21; i++) frame(start + i * 100);
    assert.ok(!pinsHidden());
    assert.deepEqual(shelfPose(), initialPose);
  }
  assert.ok($('.room').classList.contains('approaching'));
  checkReturn(4300, deskView, 1050);
  assert.ok(!$('.room').classList.contains('approaching'));
  const first = room.hits.find((h) => h.id === 0);
  const ev = { clientX: first.x + first.w / 2, clientY: first.y + first.h / 2, pointerId: 7, button: 0 };
  canvas.onpointerdown(ev);
  canvas.onpointerup(ev);
  frame(6630);
  frame(6990);
  escape();
  frame(7070);
  assert.ok(!dlg.open && shell.classList.contains('approaching'));
  canvas.onpointerdown(ev);
  canvas.onpointerup(ev);
  frame(7330);
  timeOffset += 200;
  frame(7620);
  assert.ok(!dlg.open);
  frame(7830);
  const lastSpine = brightness(buffer);
  frame(7900);
  assert.ok(Math.abs(lastSpine - brightness(buffer)) < 1);
  assert.ok(dlg.open);
  assert.equal($('.chapter-heading h2').textContent, library.bindings[0].label);
  await click('.item');
  await click('.close');
  assert.ok($('.room').classList.contains('approaching'));
  frame(7940);
  frame(8090);
  frame(8360);
  frame(8570);
  assert.ok(pinsHidden());
  assert.ok(!dlg.open && $('.room').classList.contains('approaching'));
  frame(8830);
  assert.deepEqual(shelfPose(), initialPose);
  for (const key of ['t', 'T', '?'])
    document.dispatchEvent(Object.assign(new Event('keydown'), { key }));
  assert.ok(!dlg.open && !$('.room').classList.contains('approaching'));
  await click('.shelf-signs [data-act=row1]');
  frame(8900);
  assert.notDeepEqual(shelfPose(), initialPose);
  assert.ok(!dlg.open && !shell.classList.contains('approaching'));
  for (let t = 8950; t <= 10150; t += 50) frame(t);
  const beforeReading = checkShelf(1);
  const tapFocused = {
    ...spineTap,
    clientX: beforeReading.x + (slot.x + slot.w / 2 - 91.5) * beforeReading.unit,
    clientY: beforeReading.y + (slot.y + slot.h / 2 - 173) * beforeReading.unit,
  };
  canvas.onpointerdown(tapFocused);
  canvas.onpointerup(tapFocused);
  frame(10200);
  frame(11450);
  assert.ok(dlg.open && pinsHidden());
  await click('.item');
  escape();
  assert.ok(dlg.open && dlg.dataset.view === 'listing');
  escape();
  frame(11500);
  frame(11900);
  assert.ok(pinsHidden());
  frame(12400);
  checkShelf(1);
  document.dispatchEvent(Object.assign(new Event('keydown'), { key: 'Escape' }));
  for (let t = 12450; t <= 13650; t += 50) frame(t);
  assert.ok(!dlg.open && $('.shelf-index').hidden);
  timeOffset += 2250;
  const roundedPose = (poses) =>
    poses.map((pose) => pose.replace(/-?[\d.]+(?=px)/g, (n) => Math.round(n)));
  assert.deepEqual(roundedPose(shelfPose()), roundedPose(initialPose));
  await useProp('map');
  frame(11530);
  frame(11810);
  assert.ok(!dlg.open);
  frame(12170);
  assert.ok(!dlg.open);
  const lifting = buffer.toBuffer('image/png');
  frame(12530);
  assert.ok(!dlg.open);
  assert.ok(!lifting.equals(buffer.toBuffer('image/png')));
  frame(12670);
  const lastMap = brightness(buffer);
  frame(12730);
  assert.ok(Math.abs(lastMap - brightness(buffer)) < 1);
  assert.equal(dlg.dataset.view, 'friends');
  assert.ok(dlg.open);
  assert.ok(parseFloat(dlg.style.getPropertyValue('--chart-width')) > 900);
  assert.ok(frames.every((link) => link.hidden));
  const mapView = shelfPose();
  assert.notDeepEqual(mapView, initialPose);
  await click('.home-base');
  assert.ok($('.room').classList.contains('approaching'));
  checkReturn(12830, mapView, 540);
  assert.deepEqual(visibleProjects(), firstSlots);
  assert.ok(!$('.room').classList.contains('approaching'));
  reduced = true;
  await click('.tool[data-act=lamp]');
  assert.equal(canvas.dataset.scenery, firstView);
  assert.equal(storage.get('craft:night'), '1');
  assert.ok(document.documentElement.classList.contains('night'));
  reduced = false;
  await useProp('book');
  frame(15100);
  frame(15720);
  assert.ok(dlg.inert && !dlg.open);
  frame(16040);
  assert.ok(dlg.open && pinsHidden());
  await click('.item');
  await click('.close');
  assert.ok(dlg.inert && pinsHidden());
  frame(16100);
  assert.equal(dlg.dataset.view, 'reading');
  frame(16400);
  assert.ok(pinsHidden());
  frame(16800);
  assert.ok(dlg.inert && pinsHidden());
  frame(17160);
  assert.ok(!dlg.inert && !pinsHidden() && !dlg.classList.contains('desk'));
  reduced = true;
  await click('.tool[data-act=lamp]');
  assert.ok(!document.documentElement.classList.contains('night'));
  frame(17200);
  reduced = false;
  if (scrollable) {
    await click('.rack-next');
    frame(17300);
    assert.equal(visibleProjects().length, 0);
    for (const time of [17400, 17500, 17600, 17700]) frame(time);
    assert.deepEqual(visibleProjects(), [1, 2, 3]);
  } else assert.deepEqual(visibleProjects(), firstSlots);
  await useProp('letter');
  frame(18000);
  frame(18600);
  assert.ok(!dlg.open && $('.room').classList.contains('approaching'));
  frame(19100);
  assert.ok(dlg.open && dlg.dataset.view === 'letter' && pinsHidden());
  await click('.close');
  frame(19200);
  frame(19400);
  await useProp('letter');
  frame(19750);
  assert.ok(dlg.open && dlg.dataset.view === 'letter');
  await click('.close');
  timeOffset += 600;
  frame(19200);
  frame(19600);
  assert.ok(pinsHidden() && !dlg.open);
  frame(20000);
  assert.ok(!pinsHidden() && !$('.room').classList.contains('approaching'));
  await useProp('letter');
  frame(20100);
  document.dispatchEvent(Object.assign(new Event('keydown'), { key: 'Escape' }));
  frame(20200);
  assert.ok(!dlg.open && !pinsHidden());
  // A denied permission must leave touch navigation intact. No prompt on load.
  if (source === html) {
    const tilt = $('header [data-act=tilt]');
    assert.ok(!tilt.hidden && direction && !asked);
    await click('header [data-act=tilt]');
    assert.equal(asked, 1);
    assert.ok(!$('.toast').classList.contains('scene-hint'));
    assert.ok(!direction && tilt.getAttribute('aria-pressed') === 'false');
    permission = 'granted';
    await click('header [data-act=tilt]');
    assert.ok(direction && tilt.getAttribute('aria-pressed') === 'true');
    direction({ beta: 20, gamma: 0 });
    frame(20300);
    const rest = shelfPose();
    direction({ beta: 20, gamma: 13 });
    frame(20400);
    assert.notDeepEqual(shelfPose(), rest);
    await click('header [data-act=tilt]');
    assert.ok(!direction && storage.get('craft:tilt') === 'off');
  }
  reduced = true;
  frame(20500);
  await click('.pin[data-act=shelf]');
  frame(20600);
  const sign = $('.shelf-signs button');
  const originalWidth = parseFloat(sign.style.width);
  const pointer = (phase, pointerId, clientX, clientY) =>
    shell.dispatchEvent(
      Object.assign(new Event('pointer' + phase), { pointerId, clientX, clientY, pointerType: 'touch' }),
    );
  pointer('down', 1, 540, 360);
  pointer('down', 2, 740, 360);
  pointer('move', 1, 490, 360);
  pointer('move', 2, 790, 360);
  frame(20700);
  assert.ok(Math.abs(parseFloat(sign.style.width) / originalWidth - 1.5) < 0.001);
  const zoomed = shelfPose();
  pointer('move', 1, 530, 380);
  pointer('move', 2, 830, 380);
  pointer('up', 2, 830, 380);
  pointer('up', 1, 530, 380);
  frame(20800);
  assert.ok(!dlg.open && !$('.pin[data-act=shelf]').hidden);
  const panned = shelfPose();
  assert.notDeepEqual(zoomed, panned);
  await click('.shelf-index');
  await click('.close');
  frame(20900);
  assert.deepEqual(shelfPose(), panned);
  await click('.overview');
  frame(21000);
  assert.deepEqual(shelfPose(), initialPose);
  console.log(
    module.getAttribute('src') ? 'Web' : 'Standalone',
    library.bindings.length,
    'spines, shelf and row focus, portrait book selection, full index, window selection and switching, world generation, first-frame positions, full titles, paging, search, reading, previous/next previews, map fit, pinch, pan, Ctrl+wheel, letter animation, compass profile, history, local clock, site notice, profile, five-page turn, GitHub carousel, project focus and full list, tilt permission, room pinch and saved focus, day/night zoom, hidden pins during camera return, opening and closing animations, spine targeting, automatic camera return, Markdown outline and light tests passed.',
  );
}
