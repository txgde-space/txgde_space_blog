import { Library, initial, type Binding, type Hit, type Target } from './scene';
type Entry = {
  binding: Binding;
  title: string;
  display: string;
  day: string;
  url: string;
  description: string;
  cat: string;
  tags: string[];
  minutes: number;
};
const get = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const make = (name: string, text = '') => {
  const node = document.createElement(name);
  node.textContent = text;
  return node;
};
const books: Entry[] = JSON.parse(get('#books').textContent!);
const colors = books.map((post, i) =>
  post.cat === 'CTF'
    ? 1
    : post.tags.includes('ns-3')
      ? 0
      : post.cat === '学习笔记'
        ? [3, 5, 0][Math.floor(i / 3) % 3]
        : post.cat === 'Linux'
          ? 2
          : 4,
);
const ink = ['#17728c', '#b13931', '#498038', '#845591', '#d37432', '#434e90'];
const canvas = get<HTMLCanvasElement>('#world');
const c = canvas.getContext('2d', { alpha: false })!;
const room = new Library(
  (w, h) => {
    const a = document.createElement('canvas');
    a.width = w;
    a.height = h;
    return a;
  },
  colors,
  books.map((p) => p.binding),
);
const signs = all('.shelf-signs button');
const names = signs.map((sign) => sign.textContent!.trim());
const toggle = get('.tool.bindings');
const state = initial();
if (!document.fullscreenEnabled) get('.fullscreen').hidden = true;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const panel = get<HTMLDialogElement>('#panel');
const tooltip = get('.tooltip'),
  toast = get('.toast'),
  titles = get('.titles'),
  reader = get('article'),
  input = get<HTMLInputElement>('.filters input');
const save = get<HTMLButtonElement>('.save'),
  back = get<HTMLButtonElement>('.back'),
  filters = get('.filters');
const slots = all('.slot'),
  pins = all('.pin');
const nightButton = get('.tool[data-act=lamp]');
const labels: Record<Target, string> = {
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
state.named = readKey('bindings') !== '0';
toggle.setAttribute('aria-pressed', String(state.named));
state.night = readKey('night') === '1';
nightButton.setAttribute('aria-pressed', String(state.night));
let messageTimer = 0;
function tell(message: string) {
  clearTimeout(messageTimer);
  toast.textContent = message;
  toast.hidden = false;
  messageTimer = window.setTimeout(() => (toast.hidden = true), 2400);
}
let screen = 'shelf',
  cat = '',
  book = -1,
  returnToList = false,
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
  tooltip.hidden = toast.hidden = true;
  state.hover = -1;
  state.pull = 0;
  target = undefined;
  flight = 0;
  for (const el of sections) el.hidden = el.id !== section;
  back.hidden = section !== 'reading' || !returnToList;
  get('#panel-title').textContent = title;
  if (!panel.open) panel.showModal();
  get('.close').focus({ preventScroll: true });
}
function renderList() {
  titles.replaceChildren();
  const query = input.value.trim().toLowerCase();
  let year = '';
  for (const btn of all('.cats button'))
    btn.setAttribute('aria-pressed', String(btn.dataset.cat === cat));
  const group = screen.startsWith('row') ? room.rows[Number(screen.slice(3))] : undefined;
  const order = group ?? books.map((_, i) => i);
  for (const i of order) {
    const p = books[i];
    if (screen === 'chest' && !saved.has(p.url)) continue;
    if (cat && p.cat !== cat) continue;
    if (
      query &&
      ![p.title, p.display, p.binding.label, p.cat, p.description, ...p.tags]
        .join(' ')
        .toLowerCase()
        .includes(query)
    )
      continue;
    if (screen === 'archive' && p.day.slice(0, 4) !== year) {
      year = p.day.slice(0, 4);
      titles.append(make('h2', year));
    }
    const btn = make('button');
    btn.className = 'item';
    btn.dataset.read = String(i);
    btn.style.setProperty('--tint', ink[colors[i]]);
    const short = make('span', p.binding.label);
    short.className = 'spine-ref';
    btn.append(make('i'));
    if (group) btn.append(short);
    btn.append(
      make('b', group ? p.title : p.display),
      make('small', p.day + (saved.has(p.url) ? ' ★' : '')),
    );
    titles.append(btn);
  }
  if (!titles.childElementCount) {
    const empty = make(
      'div',
      screen === 'chest'
        ? '宝箱里还没有书。打开文章，点「☆ 收藏」就能放进来。'
        : '没有找到符合条件的文章。',
    );
    empty.className = 'empty';
    if (screen === 'chest') {
      const btn = make('button', '去书架看看');
      btn.dataset.act = 'shelf';
      empty.append(make('br'), make('br'), btn);
    }
    titles.append(empty);
  }
  titles.scrollTop = 0;
}
function list(mode: string, resume = false) {
  screen = mode;
  book = -1;
  loadId++;
  if (!resume) {
    cat = '';
    input.value = '';
    categoryScroll = 0;
  }
  const title = (
    { shelf: '分类书架', archive: '文章归档', search: '搜索笔记', chest: '收藏箱' } as Record<
      string,
      string
    >
  )[mode];
  const rowMode = mode.startsWith('row');
  filters.hidden = mode === 'chest' || mode === 'archive' || rowMode;
  titles.classList.toggle('one-row', rowMode);
  open('listing', rowMode ? names[Number(mode.slice(3))] + ' · 完整书目' : title);
  renderList();
  titles.scrollTop = categoryScroll;
  if (mode === 'search') input.focus();
}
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
async function read(i: number, fromList: boolean) {
  if (!books[i]) return;
  saveScroll();
  book = i;
  returnToList = fromList;
  const p = books[i],
    id = ++loadId;
  open('reading', p.cat);
  if (!pages) normal.href = p.url;
  get<HTMLButtonElement>('.older').disabled = i === books.length - 1;
  get<HTMLButtonElement>('.newer').disabled = i === 0;
  get('.turn span').textContent = books.length - i + ' / ' + books.length;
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
    status.replaceWith(contents.get(i)!.cloneNode(true));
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
get('.older').onclick = () => read(book + 1, returnToList);
get('.newer').onclick = () => read(book - 1, returnToList);
get('.close').onclick = () => panel.close();
back.onclick = () => {
  saveScroll();
  list(screen, true);
};
panel.addEventListener('close', () => {
  saveScroll();
  book = -1;
  loadId++;
  returnToList = false;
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
input.oninput = renderList;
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
let clickTimer = 0,
  flight = 0;
function act(id: Hit['id'] | string) {
  clearTimeout(clickTimer);
  if (typeof id === 'number') {
    read(id, false);
    return;
  }
  if (id === 'bindings') {
    state.named = !state.named;
    writeKey('bindings', state.named ? '1' : '0');
    toggle.setAttribute('aria-pressed', String(state.named));
    hoverAt(undefined, 0, 0);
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
  if (id === 'book') {
    if (reduced.matches || panel.open) {
      read(0, false);
      return;
    }
    flight = performance.now();
    clickTimer = window.setTimeout(() => read(0, false), 330);
    return;
  }
  if (id === 'help') open('tips', "Thous's Craft");
  else if (id === 'map') open('friends', '友人地图');
  else list(id === 'quill' ? 'search' : id);
}
document.addEventListener('click', (e) => {
  const el = (e.target as Element).closest<HTMLElement>('[data-act],[data-read],[data-cat]');
  if (!el) return;
  if (el.dataset.read !== undefined) {
    categoryScroll = titles.scrollTop;
    read(Number(el.dataset.read), true);
  } else if (el.dataset.cat !== undefined) {
    cat = el.dataset.cat;
    renderList();
  } else if (el.dataset.act) act(el.dataset.act);
});
function reset() {
  z = 1;
  focusX = 320;
  focusY = 180;
  destPan = 0;
  destX = destY = 0;
}
document.addEventListener('keydown', (e) => {
  if (panel.open || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  if ('12345'.includes(e.key)) slots[Number(e.key) - 1]?.click();
  else if (e.key.toLowerCase() === 't') act('bindings');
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
  return Math.max(0, 327 - canvas.width / (2 * scale() * z));
}
function size() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  ratio = Math.min(2, Math.max(1, devicePixelRatio), 1800 / w, 1120 / h);
  canvas.width = Math.max(1, Math.round(w * ratio));
  canvas.height = Math.max(1, Math.round(h * ratio));
  reset();
  state.pan = 0;
  state.zoom = 1;
  state.cx = 320;
  state.cy = 180;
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
    if (!flight) {
      state.hover = typeof id === 'number' ? id : -1;
      state.pull = 0;
    }
    const key = typeof id === 'number' ? 'shelf' : id;
    slots.forEach((el) => el.classList.toggle('lit', el.dataset.act === key));
    canvas.style.cursor = id !== undefined ? 'pointer' : limit() ? 'grab' : 'default';
    tooltip.hidden = id === undefined;
    if (typeof id === 'number') {
      const p = books[id];
      tooltip.replaceChildren(
        make('b', state.named ? p.title : p.display),
        make('small', p.day + ' · ' + p.cat + ' · ' + p.minutes + ' 分钟'),
      );
    } else if (id) tooltip.textContent = labels[id];
  }
  if (!tooltip.hidden) {
    tooltip.style.left = clamp(x + 18, 8, innerWidth - tooltip.offsetWidth - 8) + 'px';
    tooltip.style.top = clamp(y + 18, 8, innerHeight - tooltip.offsetHeight - 8) + 'px';
  }
}
canvas.onpointerdown = (e) => {
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  pointer.origin = e.clientX;
  pointer.pan = focusX - 320 + destPan;
  pointer.drag = false;
  pointer.id = e.pointerId;
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = (e) => {
  if (panel.open) return;
  if (pointer.id === e.pointerId && Math.abs(e.clientX - pointer.origin) > 7 && limit() > 0)
    pointer.drag = true;
  if (pointer.drag && pointer.id === e.pointerId) {
    destPan =
      clamp(pointer.pan + ((pointer.origin - e.clientX) * ratio) / (scale() * z), -limit(), limit()) -
      (focusX - 320);
    hoverAt(undefined, 0, 0);
    return;
  }
  destX = (e.clientX / innerWidth) * 2 - 1;
  destY = (e.clientY / innerHeight) * 2 - 1;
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
  hoverAt(undefined, 0, 0);
  destX = destY = 0;
};
canvas.addEventListener(
  'wheel',
  (e) => {
    if (panel.open) return;
    e.preventDefault();
    const p = point(e);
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
    const ly = Math.max(0, 180 - canvas.height / (2 * scale() * z));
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
  const shelf = room.hits.find((h) => h.id === 'shelf')!;
  const unit = shelf.w / 171 / ratio;
  signs.forEach((sign, row) => {
    const x = shelf.x / ratio + (91.5 - 6) * unit;
    const y = shelf.y / ratio + (112 + row * 61 - 41) * unit;
    sign.hidden = !state.named || x < 0 || x > innerWidth || y < 0 || y > innerHeight;
    if (!sign.hidden) {
      sign.style.width = 61 * unit + 'px';
      sign.style.height = Math.max(24, 12 * unit) + 'px';
      sign.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%)';
    }
  });

  for (const pin of pins) {
    const key = pin.dataset.act;
    const hit = room.hits.find((h) => h.id === key)!;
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
  if (panel.open || document.hidden || now - last < 1000 / 46) return;
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const slow = reduced.matches;
  const ease = slow ? 1 : 1 - Math.exp(-dt * 7);
  state.mx += ((slow ? 0 : destX) - state.mx) * ease;
  state.my += ((slow ? 0 : destY) - state.my) * ease;
  state.pan += (destPan - state.pan) * ease;
  state.zoom += (z - state.zoom) * ease;
  state.cx += (focusX - state.cx) * ease;
  state.cy += (focusY - state.cy) * ease;
  if (!slow) state.t += dt;
  state.pet = Math.max(0, state.pet - dt * 0.65);
  if (flight) {
    state.hover = -2;
    state.pull = Math.min(1, (now - flight) / 320);
    if (state.pull >= 1) {
      state.hover = -1;
      flight = 0;
      state.pull = 0;
    }
  } else state.pull += (1 - state.pull) * ease * 1.25;
  room.draw(c, state, canvas.width, canvas.height, names);
  badges();
}
requestAnimationFrame(frame);
if (canvas.width / canvas.height < 1.38) tell('左右拖动，看看书架和地图');
