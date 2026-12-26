import { connectOutline } from './outline';
import { cameraFor, type Opening } from './opening';
import type { Theme, Tool } from './config';
import { attachPlayer } from './player';
import { Library, initial, type Hit, type Target } from './scene';
import { catalog, type Entry } from './catalog';
import { anchors, paintAtlas } from './atlas';
const get = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const make = (name: string, text = '') => {
  const node = document.createElement(name);
  node.textContent = text;
  return node;
};
const books: Entry[] = JSON.parse(get('#books').textContent!);
const options: Theme['options'] = JSON.parse(get('#craft-options').textContent!);
const has = (id: Tool) => options.enabled.includes(id);
const library = catalog(books, options.shelfSize);
const canvas = get<HTMLCanvasElement>('#world');
const c = canvas.getContext('2d', { alpha: false })!;
const room = new Library(
  (w, h) => {
    const a = document.createElement('canvas');
    a.width = w;
    a.height = h;
    return a;
  },
  library.bindings,
  options.enabled,
  all('.port').length,
);
const signs = all('.shelf-signs button');
const names = signs.map((sign) => sign.textContent!.trim());

const state = initial();
const loadMusic = has('music')
  ? attachPlayer(get('#music'), options.music, (on) => {
      state.playing = on;
      get('.room').classList.toggle('playing', on);
    })
  : undefined;
if (!document.fullscreenEnabled) get('.fullscreen').hidden = true;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const panel = get<HTMLDialogElement>('#panel');
const tooltip = get('.tooltip'),
  toast = get('.toast'),
  titles = get('.titles'),
  reader = get('article'),
  input = get<HTMLInputElement>('.filters input');
const outline = connectOutline(get('#reading'), reader);
const save = get<HTMLButtonElement>('.save'),
  back = get<HTMLButtonElement>('.back'),
  filters = get('.filters');
const slots = all('.slot'),
  pins = all('.pin');
const nightButton = get('.tool[data-act=lamp]');
const labels: Record<Target, string> = {
  music: '唱片机 · 播放音乐',
  compass: '指南针 · 随机读一篇',
  letter: '站长来信 · 关于与订阅',
  clock: '座钟 · 阅读足迹',
  lamp: '切换昼夜',
  map: '友人地图',
  cat: '摸摸猫',
  chest: '我的收藏',
  pot: '窗台的小花',
  book: '最新文章',
  shelf: '分类书架',
  archive: '文章归档',
  quill: '搜索笔记',
};
const readKey = (key: string) => {
  try {
    return localStorage.getItem('craft:' + key);
  } catch {
    return null;
  }
};
function writeKey(key: string, value: string) {
  try {
    localStorage.setItem('craft:' + key, value);
    return true;
  } catch {
    return false;
  }
}
let saved = new Set<string>();
try {
  saved = new Set(JSON.parse(readKey('saved') || '[]'));
} catch {}

const storedNight = readKey('night');
state.night =
  storedNight !== null
    ? storedNight === '1'
    : options.lighting === 'night' ||
      (options.lighting === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
let recent: string[] = [];
if (has('clock'))
  try {
    const urls: unknown = JSON.parse(readKey('recent') || '[]');
    if (Array.isArray(urls))
      recent = urls.filter((url) => books.some((b) => b.url === url)).slice(0, options.historyLimit);
  } catch {}
function remember(url: string) {
  if (!has('clock')) return;
  recent = [url, ...recent.filter((item) => item !== url)].slice(0, options.historyLimit);
  writeKey('recent', JSON.stringify(recent));
}

nightButton.setAttribute('aria-pressed', String(state.night));
let messageTimer = 0;
function tell(message: string) {
  clearTimeout(messageTimer);
  toast.textContent = message;
  toast.hidden = false;
  messageTimer = window.setTimeout(() => (toast.hidden = true), 2400);
}
let screen = 'shelf',
  book = -1,
  categoryScroll = 0,
  loadId = 0;
const contents = new Map<number, HTMLElement>();
const bundled = get('#local-pages');
const pages: string[] | undefined = bundled ? JSON.parse(bundled.textContent!) : undefined;
const normal = get<HTMLAnchorElement>('.original');
if (pages) {
  normal.removeAttribute('href');
  normal.setAttribute('role', 'button');
  normal.tabIndex = 0;
  normal.onclick = () => {
    panel.classList.toggle('focus');
    normal.textContent = panel.classList.contains('focus') ? '返回书房' : '专注阅读';
  };
  normal.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      normal.click();
    }
  };
}
const sections = all('#panel section');
function open(section: string, title: string) {
  roomUI.classList.add('inspecting');
  outline.clear();
  panel.dataset.view = section;
  tooltip.hidden = toast.hidden = true;
  state.hover = -1;
  state.pull = 0;
  target = undefined;
  panel.classList.remove('arrived');
  for (const el of sections) el.hidden = el.id !== section;
  back.hidden = section !== 'reading';
  get('#panel-title').textContent = title;
  if (!panel.open) panel.showModal();
  get('.close').focus({ preventScroll: true });
}
const tabs = all('.tabs button'),
  chapters = get('.chapters');
const perPage = options.perPage;
let indexRow = 0,
  selected = -1,
  pageIndex = 0,
  matching: number[] = [];
const feed = books.map((_, i) => i);

function chooseIndex(row: number) {
  indexRow = row;
  tabs.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === row)));
  chapters.replaceChildren();
  const options = [{ label: '最新文章', items: feed }, ...library.all[row]];
  for (const [i, g] of options.entries()) {
    const btn = make('button');
    btn.dataset.group = String(i - 1);
    btn.append(make('span', g.label), make('b', String(g.items.length)));
    chapters.append(btn);
  }
  chapters.scrollTop = 0;
}
function renderList() {
  const query = input.value.trim().toLowerCase();
  const group = library.all[indexRow][selected];
  const title =
    group?.label ??
    (
      { clock: '阅读足迹', chest: '我的收藏', search: '搜索笔记', archive: '文章归档' } as Record<
        string,
        string
      >
    )[screen] ??
    '最新文章';
  const isChapters =
    screen === 'clock' || screen === 'chest' || screen === 'search' || screen === 'archive';
  for (const el of all('.chapters button'))
    el.setAttribute('aria-pressed', String(!isChapters && Number(el.dataset.group) === selected));
  const source =
    screen === 'clock'
      ? recent.map((url) => books.findIndex((b) => b.url === url))
      : (group?.items ?? feed);
  matching = source.filter((i) => {
    const post = books[i];
    if (screen === 'chest' && !saved.has(post.url)) return false;
    return (
      !query ||
      [post.title, post.description, ...post.categories, ...post.tags]
        .join(' ')
        .toLowerCase()
        .includes(query)
    );
  });
  const total = Math.max(1, Math.ceil(matching.length / perPage));
  pageIndex = clamp(pageIndex, 0, total - 1);
  get('#panel-title').textContent = title;
  get('.chapter-heading h2').textContent = title;
  get('.clear-history').hidden = screen !== 'clock' || !matching.length;
  get('.chapter-heading small').textContent = matching.length + ' 篇';
  get('.pagination span').textContent = '第 ' + (pageIndex + 1) + ' / ' + total + ' 页';
  get<HTMLButtonElement>('.prev-page').disabled = pageIndex === 0;
  get<HTMLButtonElement>('.next-page').disabled = pageIndex === total - 1;
  titles.replaceChildren();
  for (const [pos, i] of matching.slice(pageIndex * perPage, (pageIndex + 1) * perPage).entries()) {
    const p = books[i],
      btn = make('button');
    btn.className = 'item';
    btn.dataset.read = String(i);
    btn.append(
      make('i', String(pageIndex * perPage + pos + 1).padStart(2, '0')),
      make('b', p.title),
      make('small', p.day + (has('chest') && saved.has(p.url) ? ' ★' : '')),
    );
    titles.append(btn);
  }
  if (!matching.length) {
    const msg = make(
      'div',
      screen === 'clock'
        ? '还没有阅读记录。打开文章后会在这里留下足迹。'
        : screen === 'chest'
          ? '宝箱还是空的。在文章中点「☆ 收藏」就能放进来。'
          : '没有匹配的文章。',
    );
    msg.className = 'empty';
    titles.append(msg);
  }
  titles.scrollTop = 0;
}
function turnPage(delta: number) {
  const next = pageIndex + delta;
  if (next < 0 || next * perPage >= matching.length) return;
  pageIndex = next;
  renderList();
  if (!reduced.matches)
    titles.animate?.(
      [
        { opacity: 0.2, transform: 'translateX(' + delta * 9 + 'px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 190 },
    );
}
function list(mode: string, resume = false, selection = -1) {
  screen = mode;
  book = -1;
  loadId++;
  if (!resume) {
    selected = selection;
    pageIndex = 0;
    categoryScroll = 0;
    input.value = '';
    chooseIndex(mode.startsWith('row') ? Number(mode.slice(3)) : mode === 'archive' ? 2 : 0);
  }
  panel.classList.remove('focus');
  if (pages) normal.textContent = '专注阅读';
  filters.hidden = mode !== 'search';
  open('listing', '目录');
  panel.classList.toggle('index-open', !resume && mode.startsWith('row') && selection === -1);
  renderList();
  titles.scrollTop = categoryScroll;
  if (selected >= 0)
    chapters.querySelector<HTMLElement>('[aria-pressed=true]')?.scrollIntoView?.({ block: 'nearest' });
  if (mode === 'search') input.focus();
}
for (const button of all('.show-index')) button.onclick = () => panel.classList.toggle('index-open');
get('.clear-history').onclick = () => {
  recent = [];
  writeKey('recent', '[]');
  renderList();
};
get('.prev-page').onclick = () => turnPage(-1);
get('.next-page').onclick = () => turnPage(1);
const atlas = get<HTMLCanvasElement>('#atlas');
const flags = all('.port');
let mapPage = 0;
function drawAtlas() {
  const vertical = innerWidth < 720 && innerHeight >= innerWidth;
  const limit = vertical ? 2 : 4;
  const total = Math.max(1, Math.ceil(flags.length / limit));
  mapPage = clamp(mapPage, 0, total - 1);
  const first = mapPage * limit;
  const points = anchors(Math.min(limit, flags.length - first), vertical);
  atlas.width = vertical ? 110 : 218;
  atlas.height = vertical ? 175 : 128;
  paintAtlas(atlas.getContext('2d')!, points, mapPage);
  for (const [i, node] of flags.entries()) {
    const p = points[i - first];
    node.hidden = !p;
    if (!p) continue;
    node.style.left = p[0] * 100 + '%';
    node.style.top = p[1] * 100 + '%';
  }
  const west = get<HTMLButtonElement>('.west'),
    east = get<HTMLButtonElement>('.east');
  west.hidden = east.hidden = total === 1;
  west.disabled = mapPage === 0;
  east.disabled = mapPage === total - 1;
}
get('.west').onclick = () => {
  mapPage--;
  drawAtlas();
};
get('.east').onclick = () => {
  mapPage++;
  drawAtlas();
};
get('.home-base').onclick = () => panel.close();
for (const flag of [...flags, get('.home-base')]) {
  const img = flag.querySelector('img');
  if (!img) continue;
  img.onerror = () => {
    img.hidden = true;
  };
}
window.addEventListener('resize', () => {
  if (panel.open && panel.dataset.view === 'friends') drawAtlas();
});
function saveScroll() {
  if (book >= 0 && reader.querySelector('.prose'))
    writeKey('pos:' + books[book].url, String(reader.scrollTop));
}
function mark() {
  const isSaved = saved.has(books[book].url);
  save.textContent = isSaved ? '★ 已收藏' : '☆ 收藏';
  save.setAttribute('aria-pressed', String(isSaved));
}
function goToHash(anchor: string) {
  const target = Array.from(reader.querySelectorAll('[id]')).find(
    (el) => el.id === decodeURIComponent(anchor),
  );
  target?.scrollIntoView({ block: 'start' });
}
async function read(i: number) {
  if (!books[i]) return;
  saveScroll();
  book = i;
  const p = books[i],
    id = ++loadId;
  open('reading', p.categories[0] || '文章');
  if (!pages) normal.href = p.url;
  const pos = matching.indexOf(i);
  pageIndex = Math.floor(pos / perPage);
  get<HTMLButtonElement>('.older').disabled = pos === matching.length - 1;
  get<HTMLButtonElement>('.newer').disabled = pos <= 0;
  get('.turn span').textContent = pos + 1 + ' / ' + matching.length;
  mark();
  const title = make('h2', p.title);
  title.className = 'headline';
  const meta = make('div', p.day + '　·　' + p.minutes + ' 分钟阅读');
  meta.className = 'byline';
  const status = make('p', p.description);
  reader.replaceChildren(title, meta, status);
  reader.scrollTop = 0;
  try {
    if (!contents.has(i)) {
      const res = pages ? new Response(pages[i]) : await fetch(p.url);
      if (!res.ok) throw Error();
      const el = new DOMParser()
        .parseFromString(await res.text(), 'text/html')
        .querySelector<HTMLElement>('.reading .prose');
      if (!el) throw Error();
      el.querySelectorAll('script,style,iframe,object,embed').forEach((node) => node.remove());
      el.querySelectorAll('a[href]').forEach((node) => {
        const href = node.getAttribute('href')!;
        if (!href.startsWith('#'))
          node.setAttribute('href', new URL(href, new URL(p.url, location.href)).href);
      });
      el.querySelectorAll('img').forEach((img) => {
        img.loading = 'lazy';
      });
      contents.set(i, el);
    }
    if (id !== loadId || !panel.open) return;
    remember(p.url);
    status.replaceWith(contents.get(i)!.cloneNode(true));
    outline.build();
    reader.scrollTop = Number(readKey('pos:' + p.url) || 0);
    reader.focus({ preventScroll: true });
  } catch {
    if (id === loadId) status.textContent = '暂时没能加载正文。请点击「专注阅读」打开原文。';
  }
}
save.onclick = () => {
  const url = books[book].url;
  if (saved.has(url)) saved.delete(url);
  else saved.add(url);
  mark();
  if (!writeKey('saved', JSON.stringify([...saved]))) save.textContent = '仅本次有效';
};
get('.older').onclick = () => read(matching[matching.indexOf(book) + 1]);
get('.newer').onclick = () => read(matching[matching.indexOf(book) - 1]);
get('.close').onclick = () => panel.close();
back.onclick = () => {
  saveScroll();
  list(screen, true);
};
panel.addEventListener('close', () => {
  if (panel.open) return;
  roomUI.classList.remove('inspecting');
  if (anchored) reset();
  saveScroll();
  outline.clear();
  book = -1;
  loadId++;
  panel.classList.remove('focus');
  if (pages) normal.textContent = '专注阅读';
  slots.forEach((el) => el.classList.remove('lit'));
});
panel.addEventListener('click', (e) => {
  if (e.target === panel) panel.close();
});
reader.addEventListener('click', (e) => {
  const href = (e.target as Element).closest('a')?.getAttribute('href');
  if (href?.startsWith('#')) {
    e.preventDefault();
    goToHash(href.slice(1));
  }
});
input.oninput = () => {
  pageIndex = 0;
  renderList();
};
input.onkeydown = (e) => {
  if (e.key === 'Enter' && !e.isComposing) titles.querySelector<HTMLButtonElement>('.item')?.click();
};
let destX = 0,
  destY = 0,
  destPan = 0,
  z = 1,
  focusX = 320,
  focusY = 180,
  target: Hit['id'] | undefined;
type Flight = Omit<Opening, 'ratio' | 'progress'> & { mode: string; selection: number; start?: number };
let flight: Flight | undefined;
const roomUI = get('.room');
const overview = get('.overview');
overview.onclick = reset;
let anchored: Opening | undefined;
function holdCamera(opening: Opening) {
  anchored = opening;
  Object.assign(state, cameraFor(state, opening, scale(), canvas.width, canvas.height));
  z = state.zoom;
  focusX = state.cx;
  focusY = state.cy;
  destX = destY = destPan = 0;
  room.draw(c, state, canvas.width, canvas.height, names, opening);
  badges();
}
function arrive(trip: Flight) {
  stopFlight();
  holdCamera({ ...trip, progress: 1, ratio });
  if (trip.source === 'map') {
    mapPage = 0;
    open('friends', '友人地图');
    drawAtlas();
  } else list(trip.mode, false, trip.selection);
  panel.classList.add('arrived');
}
function stopFlight() {
  flight = undefined;
  roomUI.classList.remove('approaching');
}
function fly(mode: string, row: number, title: string, spineId?: number) {
  const source = mode === 'map' ? 'map' : mode === 'book' ? 'desk' : 'shelf';
  const ids = room.rows[row];
  const spine = source === 'shelf' ? room.spines[spineId ?? ids[Math.floor(ids.length / 2)]] : undefined;
  const trip: Flight = {
    source,
    spine,
    hoverPull: spine && state.hover === spine.id ? state.pull : 0,
    row,
    title,
    mode,
    selection: spineId === undefined ? -1 : library.all[row].findIndex((g) => g.label === title),
  };
  if (reduced.matches || panel.open) {
    arrive(trip);
    return;
  }
  flight = trip;
  pointer.id = -1;
  pointer.drag = false;
  state.hover = -1;
  state.pull = 0;
  target = undefined;
  tooltip.hidden = toast.hidden = true;
  roomUI.classList.add('approaching');
}
function act(id: Hit['id'] | string) {
  if (flight) return;
  if (typeof id === 'number') {
    const section = library.bindings[id];
    if (section) fly('row' + section.row, section.row, section.label, id);
    return;
  }

  if (id === 'music' || id === 'letter') {
    open(id, id === 'music' ? '唱片机' : '站长来信');
    if (id === 'music') void loadMusic?.();
    return;
  }
  if (id === 'compass') {
    if (!books.length) {
      list('book');
      return;
    }
    const pool = feed.filter((i) => books[i].url !== recent[0]);
    list('book');
    read(pool[Math.floor(Math.random() * pool.length)] ?? 0);
    return;
  }
  if (id === 'pot') {
    tell(state.night ? '小花睡着了。' : '小花正在晒太阳。');
    return;
  }
  if (id === 'cat') {
    state.pet = 1;
    return;
  }
  if (id === 'lamp') {
    state.night = !state.night;
    nightButton.setAttribute('aria-pressed', String(state.night));
    writeKey('night', state.night ? '1' : '0');
    return;
  }
  if (id === 'full') {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen?.().catch(() => tell('当前浏览器不支持全屏'));
    return;
  }
  if (id === 'book' || id === 'archive' || id === 'shelf' || id.startsWith('row')) {
    const row = id === 'archive' ? 2 : id.startsWith('row') ? Number(id.slice(3)) : 0;
    fly(id, row, id === 'book' ? '最新文章' : id === 'shelf' ? '藏书索引' : names[row]);
    return;
  }
  if (id === 'help') open('tips', document.title);
  else if (id === 'map') fly('map', 0, '友人地图');
  else list(id === 'quill' ? 'search' : id);
}
document.addEventListener('click', (e) => {
  const el = (e.target as Element).closest<HTMLElement>(
    '[data-act],[data-read],[data-index],[data-group]',
  );
  if (!el) return;
  if (el.dataset.read !== undefined) {
    categoryScroll = titles.scrollTop;
    read(Number(el.dataset.read));
  } else if (el.dataset.index !== undefined) {
    selected = -1;
    pageIndex = 0;
    screen = 'shelf';
    input.value = '';
    filters.hidden = true;
    chooseIndex(Number(el.dataset.index));
    renderList();
  } else if (el.dataset.group !== undefined) {
    panel.classList.remove('index-open');
    selected = Number(el.dataset.group);
    pageIndex = 0;
    screen = 'shelf';
    input.value = '';
    filters.hidden = true;
    renderList();
  } else if (el.dataset.act) act(el.dataset.act);
});
function reset() {
  anchored = undefined;
  z = 1;
  focusX = 320;
  focusY = 180;
  destPan = 0;
  destX = destY = 0;
}
document.addEventListener('keydown', (e) => {
  if (flight) {
    if (e.key === 'Escape') stopFlight();
    return;
  }
  if (panel.open && panel.dataset.view === 'music') return;
  if (panel.open && panel.dataset.view === 'listing' && document.activeElement !== input) {
    if (e.key === 'ArrowRight') turnPage(1);
    if (e.key === 'ArrowLeft') turnPage(-1);
  }
  if (panel.open || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') anchored = undefined;
  if (/^[1-9]$/.test(e.key)) slots[Number(e.key) - 1]?.click();
  else if (e.key.toLowerCase() === 't' && has('shelf')) act('row1');
  else if (e.key === '/') {
    e.preventDefault();
    act('search');
  } else if (e.key === 'Escape') reset();
  else if (e.key === 'ArrowLeft')
    destPan = clamp(focusX - 320 + destPan - 80, -limit(), limit()) - (focusX - 320);
  else if (e.key === 'ArrowRight')
    destPan = clamp(focusX - 320 + destPan + 80, -limit(), limit()) - (focusX - 320);
  else if (e.key === '?') act('help');
});
window.addEventListener('pagehide', saveScroll);
function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}
let ratio = 1;
function scale() {
  return Math.max(
    canvas.width / 758,
    canvas.height / 435,
    Math.min(canvas.width / 640, canvas.height / 360),
  );
}
function limit() {
  return Math.max(0, 327 - canvas.width / (2 * scale() * z), Math.abs(focusX - 320));
}
function size() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  ratio = Math.min(2, Math.max(1, devicePixelRatio), 1800 / w, 1120 / h);
  canvas.width = Math.max(1, Math.round(w * ratio));
  canvas.height = Math.max(1, Math.round(h * ratio));
  if (anchored) holdCamera({ ...anchored, ratio });
  else if (panel.open) room.draw(c, state, canvas.width, canvas.height, names);
}
size();
window.addEventListener('resize', size);
const pointer = { x: 0, y: 0, origin: 0, pan: 0, id: -1, drag: false };
function point(e: PointerEvent | WheelEvent) {
  return { x: e.clientX * ratio, y: e.clientY * ratio };
}
function hoverAt(id: Hit['id'] | undefined, x: number, y: number) {
  if (id !== target) {
    target = id;
    state.hover = typeof id === 'number' ? id : -1;
    state.pull = 0;
    const key = typeof id === 'number' ? 'shelf' : id;
    slots.forEach((el) => el.classList.toggle('lit', el.dataset.act === key));
    canvas.style.cursor = id !== undefined ? 'pointer' : limit() ? 'grab' : 'default';
    tooltip.hidden = id === undefined;
    if (typeof id === 'number') {
      const section = library.bindings[id];
      tooltip.replaceChildren(
        make('b', section.label),
        make('small', names[section.row] + ' · ' + section.items.length + ' 篇'),
      );
    } else if (id) tooltip.textContent = labels[id];
  }
  if (!tooltip.hidden) {
    tooltip.style.left = clamp(x + 18, 8, innerWidth - tooltip.offsetWidth - 8) + 'px';
    tooltip.style.top = clamp(y + 18, 8, innerHeight - tooltip.offsetHeight - 8) + 'px';
  }
}
canvas.onpointerdown = (e) => {
  if (flight) return;
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  pointer.origin = e.clientX;
  pointer.pan = focusX - 320 + destPan;
  pointer.drag = false;
  pointer.id = e.pointerId;
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = (e) => {
  if (panel.open || flight) return;
  if (pointer.id === e.pointerId && Math.abs(e.clientX - pointer.origin) > 7 && limit() > 0)
    pointer.drag = true;
  if (pointer.drag && pointer.id === e.pointerId) {
    anchored = undefined;
    destPan =
      clamp(pointer.pan + ((pointer.origin - e.clientX) * ratio) / (scale() * z), -limit(), limit()) -
      (focusX - 320);
    hoverAt(undefined, 0, 0);
    return;
  }
  if (options.parallax) {
    destX = (e.clientX / innerWidth) * 2 - 1;
    destY = (e.clientY / innerHeight) * 2 - 1;
  }
  if (e.pointerType === 'mouse') {
    const p = point(e);
    hoverAt(room.pick(p.x, p.y), e.clientX, e.clientY);
  }
};
canvas.onpointerup = (e) => {
  if (pointer.id !== e.pointerId) return;
  pointer.id = -1;
  if (!pointer.drag && e.button === 0) {
    const p = point(e);
    const id = room.pick(p.x, p.y);
    if (id !== undefined) act(id);
    else if (z > 1) reset();
  }
  pointer.drag = false;
};
canvas.onpointercancel = () => {
  pointer.id = -1;
  pointer.drag = false;
};
canvas.onpointerleave = () => {
  if (flight) return;
  hoverAt(undefined, 0, 0);
  destX = destY = 0;
};
canvas.addEventListener(
  'wheel',
  (e) => {
    if (panel.open || flight) return;
    e.preventDefault();
    const p = point(e);
    anchored = undefined;
    const old = z;
    z = clamp(z * Math.exp(-e.deltaY * 0.001), 1, 2.35);
    if (z === 1) {
      reset();
      return;
    }
    focusX = clamp(
      focusX + destPan + ((p.x - canvas.width / 2) * (1 / old - 1 / z)) / scale(),
      320 - limit(),
      320 + limit(),
    );
    const ly = Math.max(0, 180 - canvas.height / (2 * scale() * z), Math.abs(focusY - 180));
    focusY = clamp(
      focusY + ((p.y - canvas.height / 2) * (1 / old - 1 / z)) / scale(),
      180 - ly,
      180 + ly,
    );
    destPan = 0;
    hoverAt(undefined, 0, 0);
  },
  { passive: false },
);
function badges() {
  overview.hidden = !anchored && z === 1 && !destPan;
  const shelf = room.hits.find((h) => h.id === 'shelf');
  signs.forEach((sign, row) => {
    if (!shelf) {
      sign.hidden = true;
      return;
    }
    const unit = shelf.w / 171 / ratio;
    const x = shelf.x / ratio + (91.5 - 6) * unit;
    const y = shelf.y / ratio + (112 + row * 61 - 41) * unit;
    sign.hidden = !has('shelf') || x < 0 || x > innerWidth || y < 0 || y > innerHeight;
    if (!sign.hidden) {
      sign.style.width = 61 * unit + 'px';
      sign.style.height = Math.max(24, 12 * unit) + 'px';
      sign.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%)';
    }
  });

  for (const pin of pins) {
    const key = pin.dataset.act;
    const hit = room.hits.find((h) => h.id === key);
    if (!hit) {
      pin.hidden = true;
      continue;
    }
    const x = (hit.x + hit.w / 2) / ratio,
      y = hit.y / ratio;
    const top = y + (key === 'map' ? 10 : key === 'shelf' ? 12 : key === 'chest' ? 10 : -4);
    pin.hidden = x < 43 || x > innerWidth - 43 || top < 60 || top > innerHeight - 67 || state.zoom > 1.5;
    if (!pin.hidden)
      pin.style.transform =
        'translate(' + Math.round(x) + 'px,' + Math.round(top) + 'px) translate(-50%,-65%)';
  }
}
let last = -100;
function frame(now: number) {
  requestAnimationFrame(frame);
  if (panel.open || document.hidden) {
    // A long read should not consume the first frames of the return to the room.
    last = now;
    return;
  }
  if (now - last < 1000 / 46) return;
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const slow = reduced.matches;
  const ease = slow ? 1 : 1 - Math.exp(-dt * 7);
  const move = (value: number, goal: number) =>
    Math.abs(value - goal) < 0.001 ? goal : value + (goal - value) * ease;
  state.mx += ((slow ? 0 : destX) - state.mx) * ease;
  state.my += ((slow ? 0 : destY) - state.my) * ease;
  state.pan = move(state.pan, destPan);
  state.zoom = move(state.zoom, z);
  state.cx = move(state.cx, focusX);
  state.cy = move(state.cy, focusY);
  if (!slow) state.t += dt;
  state.pet = Math.max(0, state.pet - dt * 0.65);
  if (flight) {
    flight.start ??= now;
    const duration = flight.source === 'map' ? 580 : flight.source === 'desk' ? 920 : 1210;
    const progress = slow ? 1 : Math.min(1, (now - flight.start) / duration);
    const opening = { ...flight, progress, ratio };
    if (progress < 1) {
      room.draw(c, state, canvas.width, canvas.height, names, opening);
      return;
    }
    arrive(flight);
    return;
  }
  state.pull += (1 - state.pull) * ease * 1.25;
  room.draw(c, state, canvas.width, canvas.height, names);
  badges();
}
requestAnimationFrame(frame);
if (canvas.width / canvas.height < 1.38) tell('左右拖动，看看书架和地图');
