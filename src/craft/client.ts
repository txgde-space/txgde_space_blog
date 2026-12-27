import { hintText } from './hints';
import { cameraAxis, roomFade } from './room-motion';
import { articleCache } from './article-cache';
import { bookTurns } from './page-turn';
import { attachBookIndex } from './book-index';
import { attachPinch } from './room-gesture';
import { bindLanguage, countLabel, nextLanguage, postCount, t } from './i18n';
import { pickWindow, scenery, type SceneryId } from './scenery/index';
import { landscapeOnPhone, roomPoint } from './viewport';
import { prepareWorld } from './generation';
import { RackScroll } from './carousel';
import { uptime } from './time';
import { readingProgress } from './reading-progress';
import { connectOutline } from './outline';
import {
  paintChartView,
  shelfCamera,
  bookSize,
  chartSize,
  closeFlight,
  flightFrame,
  reverseFlight,
  type Flight,
  type Opening,
} from './opening';
import type { Theme, Tool } from './config';
import { components } from './components/index';
import { wholeMap } from './atlas';
import { Library, initial, type Hit, type Target } from './scene';
import { catalog, type Entry } from './catalog';
import { attachChart } from './map-view';
import { enhanceProse } from './prose';
import { routeGroup, type Destination } from './route';
const get = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const make = (name: string, text = '') => {
  const node = document.createElement(name);
  node.textContent = text;
  return node;
};
// Detach the crawlable document before binding any room controls or Markdown IDs.
const landing = get('#static-page');
landing.remove();
const destination: Destination | undefined = landing.dataset.destination
  ? JSON.parse(landing.dataset.destination)
  : undefined;
const footer = landing.querySelector('.craft-footer')!;
const homeTitle = landing.dataset.site!;
const entryTitle = document.title;
const entryPath = location.pathname + location.search;
let listPath = destination?.kind === 'list' ? entryPath : '/posts/';
let listTitle = destination?.kind === 'list' ? entryTitle : homeTitle;
function address(path: string, title: string) {
  if (pages || !window.history || !/^https?:$/.test(location.protocol)) return;
  document.title = title;
  if (location.pathname + location.search + location.hash !== path) {
    window.history.replaceState(window.history.state, '', path);
    const canonical = get<HTMLLinkElement>('link[rel=canonical]');
    canonical.href = new URL(location.pathname, canonical.href).href;
  }
}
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
  all('.port').map((link) => link.getAttribute('href')!),
  options.components,
  options.layout,
);
const windows = options.windows;
room.switchable = windows.length > 1;
const windowKey = 'craft:window:' + location.pathname;
function selectWindow(id: SceneryId) {
  room.view = id;
  canvas.dataset.scenery = id;
  try {
    sessionStorage.setItem(windowKey, id);
  } catch {}
}
let previousWindow: string | null = null;
try {
  previousWindow = sessionStorage.getItem(windowKey);
} catch {}
selectWindow(pickWindow(windows, previousWindow));
const projectLinks = all('.project-rack a');
room.projects = projectLinks.map((a) => {
  const icon = a.dataset.icon!;
  const image = /^(\/|https?:\/\/|data:image\/)/i.test(icon) ? document.createElement('img') : undefined;
  if (image) {
    image.referrerPolicy = 'no-referrer';
    image.src = icon;
  }
  return { shortName: a.dataset.label!, icon, image };
});
for (const image of document.querySelectorAll<HTMLImageElement>('.craft-icon, .sender img, .ports img')) {
  const fallback = () => { image.hidden = true; };
  if (image.complete && !image.naturalWidth) fallback();
  else image.addEventListener('error', fallback, { once: true });
}
const signs = all('.shelf-signs button');
const names: string[] = [];

const state = initial();
state.started = options.started;
const offline = document.querySelector<HTMLElement>('#notice [data-origin]');
if (offline) offline.hidden = location.origin === offline.dataset.origin;
let lastTick = -1;
function updateUptime() {
  if (options.started === undefined || !has('notice')) return;
  const now = Date.now();
  const tick = Math.floor(now / 1000);
  if (tick === lastTick) return;
  lastTick = tick;
  const { days, clock } = uptime(options.started, now);
  get('#notice [data-days]').textContent = String(days);
  get('#notice [data-time]').textContent = clock;
}
updateUptime();
if (!document.fullscreenEnabled && get('.fullscreen')) get('.fullscreen').hidden = true;
const reduced = matchMedia(options.animation.enabled ? '(prefers-reduced-motion: reduce)' : 'all');
const fade = roomFade(c, reduced);
const rack = get('.project-rack');
const projectArrows = all('.project-rack button');
const carousel = new RackScroll(projectLinks.length, Number(rack?.dataset.interval ?? 6));
let overRack = false;
if (projectArrows.length) {
  rack.onpointerenter = (event) => {
    overRack = event.pointerType !== 'touch';
  };
  rack.onpointerleave = () => {
    overRack = false;
  };
  projectArrows.forEach((button, i) => {
    button.onclick = (event) => {
      carousel.move(i ? 1 : -1, reduced.matches);
      // Keep keyboard focus, but let autoplay resume after a pointer leaves.
      if (event.detail && button === document.activeElement) button.blur();
    };
  });
}
const panel = get<HTMLDialogElement>('#panel');
const tooltip = get('.tooltip'),
  toast = get('.toast'),
  titles = get('.titles'),
  reader = get('#reading article'),
  input = get<HTMLInputElement>('.filters input');
const bookIndex = attachBookIndex(panel);
const turns = bookTurns(reduced, options.animation.turnSpeed);
const back = get<HTMLButtonElement>('.back'),
  filters = get('.filters');
const pins = all('.pin');
const nightButton = get('.tool[data-act=lamp]');
const sourceLabels: Record<Target, string> = {
  book: '最新文章',
  ...options.labels,
  window: '切换窗景',
  letter: get('#letter')?.dataset.label ?? options.labels.letter,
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
const progressButton = panel.querySelector<HTMLButtonElement>('.read-progress');
const trackProgress = progressButton ? readingProgress(reader, progressButton, reduced) : undefined;
const outline = connectOutline(
  panel, reader, options.reader, reduced, readKey('outline'),
  (visible) => writeKey('outline', visible ? '1' : '0'),
);
const labels = { ...sourceLabels };
function hint(id: string) {
  const value = id === 'letter' ? options.letterHint : options.components[id]?.label;
  if (value !== undefined) return hintText(value, state.night);
  const fallback = components[id]?.hint;
  return fallback === undefined ? labels[id] : t(hintText(fallback, state.night));
}

const localize = bindLanguage(document);
const defaults = document.documentElement.lang || 'zh-CN';
function applyLanguage(lang: string) {
  localize(lang);
  for (const button of all('[data-act="language"]')) {
    const next = nextLanguage(options.languages);
    const text = button.querySelector('span');
    if (text && button.classList.contains('tool')) text.textContent = next.short;
    if (!options.customNames.includes('language')) {
      button.title = t('切换到{language}').replace('{language}', () => next.name);
      button.setAttribute('aria-label', button.title);
    }
  }
  signs.forEach((sign, i) => {
    names[i] = sign.textContent!.trim();
  });
  for (const [id, source] of Object.entries(sourceLabels)) {
    if (id !== 'letter' && !options.customNames.includes(id)) labels[id] = t(source);
  }
  const stats = get('#compass [data-count]');
  if (stats) {
    const posts = Number(stats.dataset.count),
      tags = Number(stats.dataset.tags);
    stats.textContent = countLabel('{n} 篇文章', posts) + ' · ' + countLabel('{n} 个标签', tags);
  }
}
const preferred = has('language') && readKey('language');
applyLanguage(preferred && options.languages.includes(preferred) ? preferred : defaults);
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

function applyLighting() {
  document.documentElement.classList.toggle('night', state.night);
  for (const node of [...all('[data-hint-day]'), ...footer.querySelectorAll<HTMLElement>('[data-hint-day]')])
    node.title = (state.night ? node.dataset.hintNight : node.dataset.hintDay)!;
  for (const button of all('[data-act]')) {
    const id = button.dataset.act!;
    if ((id === 'letter' ? options.letterHint : options.components[id]?.label) !== undefined)
      button.title = hint(id);
  }
  if (!nightButton) return;
  nightButton.setAttribute('aria-pressed', String(state.night));
  if (options.components.lamp?.label === undefined) nightButton.title = t(state.night ? '切换到白天' : '切换到夜晚');
}
applyLighting();
let messageTimer = 0;
function tell(message: string, scene = false) {
  toast.classList.toggle('scene-hint', scene);
  clearTimeout(messageTimer);
  toast.textContent = message;
  toast.hidden = false;
  if (!reduced.matches) {
    toast.getAnimations?.().forEach((animation) => animation.cancel());
    const offset = scene ? '-5px' : '5px';
    toast.animate?.(
      [
        { opacity: 0, translate: '0 ' + offset },
        { opacity: 1, translate: '0 0', offset: 0.08 },
        { opacity: 1, translate: '0 0', offset: 0.86 },
        { opacity: 0, translate: '0 ' + offset },
      ],
      { duration: 2400, fill: 'both' },
    );
  }
  messageTimer = window.setTimeout(() => (toast.hidden = true), 2400);
}
let screen = 'shelf',
  book = -1,
  categoryScroll = 0,
  loadId = 0;
const bundled = get('#local-pages');
const pages: string[] | undefined = bundled ? JSON.parse(bundled.textContent!) : undefined;
const articles = articleCache(books, pages);
const paper = get('#panel > .paper');
const sections = all('#panel .paper > section');
function showSection(section: string) {
  panel.dataset.view = section;
  // A turning leaf keeps its own layout while the live paper changes size.
  paper.dataset.sheet = section;
  for (const el of sections) el.hidden = el.id !== section;
}
function open(section: string, title: string) {
  fade.cancel();
  const changingView = panel.open && panel.dataset.view !== section;
  const withinBook = (section === 'reading' && panel.dataset.view === 'listing') ||
    (section === 'listing' && panel.dataset.view === 'reading');
  roomUI.classList.add('inspecting');
  trackProgress?.();
  outline.clear();
  showSection(section);
  tooltip.hidden = toast.hidden = true;
  state.hover = -1;
  state.pull = 0;
  target = undefined;
  panel.classList.toggle('arrived', !!anchored);
  back.hidden = section !== 'reading';
  get('#panel-title').textContent = title;
  if (!panel.open) panel.showModal();
  if (changingView && !withinBook && !reduced.matches) {
    const entering = section === 'reading' ? '9px' : '-9px';
    get('#' + section).animate?.(
      [
        { opacity: 0.45, translate: entering + ' 0' },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 230, easing: 'cubic-bezier(.22,.7,.22,1)' },
    );
  }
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
let landingGroup: ReturnType<typeof routeGroup>;
function groups(row: number) {
  return landingGroup?.row === row ? [landingGroup, ...library.all[row]] : library.all[row];
}

function chooseIndex(row: number) {
  indexRow = row;
  tabs.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === row)));
  chapters.replaceChildren();
  const options = [{ label: labels.book, items: feed }, ...groups(row)];
  for (const [i, g] of options.entries()) {
    const btn = make('button');
    btn.dataset.group = String(i - 1);
    btn.append(make('span', g.label), make('b', String(g.items.length)));
    chapters.append(btn);
  }
  chapters.scrollTop = 0;
}
let fullText: Set<string> | undefined;
let pendingItem: HTMLElement | undefined;
function cancelSelection() {
  if (!pendingItem) return;
  pendingItem.removeAttribute('aria-busy');
  pendingItem = undefined;
  loadId++;
}
function renderList() {
  cancelSelection();
  turns.cancel();
  const query = input.value.trim().toLowerCase();
  const group = groups(indexRow)[selected];
  const title =
    group?.label ??
    (screen.startsWith('row') ? names[indexRow] : undefined) ??
    (screen === 'clock' || screen === 'search' || screen === 'archive' ? labels[screen] : labels.book);
  const isChapters = screen === 'clock' || screen === 'search' || screen === 'archive';
  for (const el of all('.chapters button'))
    el.setAttribute('aria-pressed', String(!isChapters && Number(el.dataset.group) === selected));
  const source =
    screen === 'clock'
      ? recent.map((url) => books.findIndex((b) => b.url === url))
      : (group?.items ?? feed);
  matching = source.filter((i) => {
    const post = books[i];
    return (
      !query ||
      fullText?.has(decodeURI(post.url)) ||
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
  get('.chapter-heading small').textContent = postCount(matching.length);
  get('.pagination span').textContent = t('第 {page} / {total} 页')
    .replace('{page}', String(pageIndex + 1)).replace('{total}', String(total));
  get<HTMLButtonElement>('.prev-page').disabled = pageIndex === 0;
  get<HTMLButtonElement>('.next-page').disabled = pageIndex === total - 1;
  titles.replaceChildren();
  for (const [pos, i] of matching.slice(pageIndex * perPage, (pageIndex + 1) * perPage).entries()) {
    const p = books[i],
      btn = make(pages ? 'button' : 'a');
    if (!pages) btn.setAttribute('href', p.url);
    btn.className = 'item';
    btn.dataset.read = String(i);
    btn.onfocus = btn.onpointerdown = () => articles.warm(i);
    btn.onpointerenter = () => {
      const timer = window.setTimeout(() => {
        if (btn.isConnected && btn.matches(':hover')) articles.warm(i);
      }, 65);
      btn.onpointerleave = () => window.clearTimeout(timer);
    };
    btn.append(
      make('i', String(pageIndex * perPage + pos + 1).padStart(2, '0')),
      make('b', p.title),
      make('small', p.day),
    );
    titles.append(btn);
  }
  if (!matching.length) {
    const msg = make(
      'div',
      screen === 'clock' ? t('还没有阅读记录。打开文章后会在这里留下足迹。') : t('没有匹配的文章。'),
    );
    msg.className = 'empty';
    titles.append(msg);
  }
  if (pageIndex === total - 1 && matching.length) titles.append(footer.cloneNode(true));
  titles.scrollTop = 0;
}
function turnPage(delta: number) {
  const next = pageIndex + delta;
  if (next < 0 || next * perPage >= matching.length) return;
  if (turns.defer(() => turnPage(delta), titles, delta)) return;
  pageIndex = next;
  turns.turn(titles, delta, renderList, false, () => turnPage(-delta));
}
function list(mode: string, resume = false, selection = -1, preview = false) {
  turns.cancel();
  reader.removeAttribute('aria-busy');
  screen = mode;
  book = -1;
  loadId++;
  if (!resume) {
    selected = selection;
    pageIndex = 0;
    categoryScroll = 0;
    input.value = '';
    fullText = undefined;
    chooseIndex(mode.startsWith('row') ? Number(mode.slice(3)) : mode === 'archive' ? 2 : 0);
  }
  filters.hidden = mode !== 'search';
  if (preview) showSection('listing');
  else open('listing', t('目录'));
  bookIndex.setOpen(!resume && (mode === 'archive' || mode.startsWith('row')) && selection === -1);
  renderList();
  titles.scrollTop = categoryScroll;
  if (selected >= 0)
    chapters.querySelector<HTMLElement>('[aria-pressed=true]')?.scrollIntoView?.({ block: 'nearest' });
  if (mode === 'search') input.focus();
}
get('.clear-history').onclick = () => {
  recent = [];
  writeKey('recent', '[]');
  renderList();
};
get('.prev-page').onclick = () => turnPage(-1);
get('.next-page').onclick = () => turnPage(1);
const letter = document.querySelector<HTMLElement>('#letter');
if (letter) {
  const base = new URL(letter.dataset.url!, get<HTMLLinkElement>('link[rel=canonical]').href);
  for (const link of letter.querySelectorAll<HTMLAnchorElement>('a[href]')) {
    const href = link.getAttribute('href')!;
    if (href.startsWith('#')) {
      link.onclick = (event) => {
        event.preventDefault();
        const id = decodeURIComponent(href.slice(1));
        Array.from(letter.querySelectorAll('[id]'))
          .find((node) => node.id === id)
          ?.scrollIntoView();
      };
    } else if (!href.startsWith('/')) link.href = new URL(href, base).href;
  }
}
const flags = all('.port');
const chart = has('map')
  ? attachChart(panel, flags, () => room.terrain().points, (view) => {
      if (anchored?.source !== 'map') return;
      anchored.view = view;
      paintChartView(c, room.terrain(), view, ratio, state.night);
    })
  : undefined;
function drawAtlas(view?: Opening['view']) {
  chart?.open(room.mapSize, view);
}
if (chart) get('.home-base').onclick = () => panel.close();
for (const flag of all('.port,.home-base')) {
  const img = flag.querySelector('img');
  if (!img) continue;
  img.onerror = () => {
    img.hidden = true;
  };
}
function saveScroll() {
  if (book >= 0 && reader.querySelector('.prose'))
    writeKey('pos:' + books[book].url, String(reader.scrollTop));
}
function goToHash(anchor: string) {
  let id = anchor;
  try {
    id = decodeURIComponent(anchor);
  } catch {
    /* A literal percent can be part of a heading. */
  }
  const target = Array.from(reader.querySelectorAll('[id]')).find((el) => el.id === id);
  target?.scrollIntoView({ block: 'start' });
}
// Resolve the hint and the click from the same position in the active list.
function linkArticle(selector: string, target: number | undefined) {
  const button = get<HTMLButtonElement>(selector);
  button.disabled = target === undefined;
  button.onfocus = button.onpointerenter = button.onpointerdown =
    target === undefined ? null : () => articles.warm(target);
  if (target === undefined) {
    button.onclick = null;
    button.removeAttribute('aria-label');
    button.removeAttribute('data-preview');
    return;
  }
  const title = books[target].title;
  button.dataset.preview = title;
  button.setAttribute('aria-label', button.textContent!.trim() + ' ' + title);
  button.onclick = () => read(target, selector === '.next-post' ? 1 : -1);
}
function selectPost(i: number) {
  book = i;
  open('reading', books[i].categories[0] || t('文章'));
  const pos = matching.indexOf(i);
  pageIndex = Math.floor(pos / perPage);
  linkArticle('.prev-post', matching[pos - 1]);
  linkArticle('.next-post', matching[pos + 1]);
  get('.turn span').textContent = pos + 1 + ' / ' + matching.length;
}
async function read(i: number, direction = 0, initial?: HTMLElement) {
  if (!books[i]) return;
  if (direction && reader.querySelector(':scope > .byline + p[aria-busy]')) return;
  if (direction && turns.defer(() => read(i, direction), reader, direction)) return;
  const previous = book;
  const p = books[i],
    id = ++loadId;
  if (!direction && !pendingItem?.classList.contains('returning-to')) turns.cancel();
  if (direction) reader.setAttribute('aria-busy', 'true');
  // Let the current page remain readable while an adjacent post is in flight.
  const title = make('h1', p.title);
  title.className = 'headline';
  const meta = make('div', p.day + '　·　' + p.minutes + ' ' + t('分钟阅读'));
  meta.className = 'byline';
  const status = make('p', p.description);
  function showPost() {
    selectPost(i);
    reader.replaceChildren(title, meta, status);
    reader.scrollTop = 0;
  }
  const fromList = !initial && !direction && !!pendingItem;
  const selectedItem = pendingItem;
  const outgoingMeta = panel.querySelector('.turned-paper article > .byline');
  let content = articles.take(i);
  // On a cold click the visible leaf can already start turning over the
  // real headline and date. Never restart that turn when the body arrives.
  const early = fromList && !content && !pages && !reduced.matches;
  function turn(render: (reversing: boolean) => void) {
    pendingItem = undefined;
    turns.turn(fromList ? titles : reader, fromList ? 1 : direction, (reversing) => {
      if (fromList || direction) showPost();
      render(reversing);
    }, fromList, direction ? () => read(previous, -direction) : undefined);
    if (selectedItem?.closest('.turned-paper')) selectedItem.classList.add('selected-post');
    selectedItem?.removeAttribute('aria-busy');
  }
  if (!direction && !fromList) showPost();
  try {
    if (!content) {
      if (initial) content = articles.direct(i, initial);
      else {
        const loading = articles.load(i);
        if (early) turn(() => status.setAttribute('aria-busy', 'true'));
        content = await loading;
      }
    }
  } catch {
    if (id !== loadId || !panel.open) return;
    status.textContent = t('暂时没能加载正文。');
    if (!pages) {
      const link = make('a', t('打开原文'));
      link.setAttribute('href', p.url);
      status.append(link);
    }
  }
  if (id !== loadId || !panel.open) return;
  status.removeAttribute('aria-busy');
  reader.removeAttribute('aria-busy');
  if (direction) saveScroll();
  function fill(reversing: boolean) {
    if (!content) return;
    remember(p.url);
    const prose = content.body.cloneNode(true) as HTMLElement;
    enhanceProse(prose);
    status.replaceWith(prose);
    reader.append(footer.cloneNode(true));
    if (initial) {
      const counter = document.querySelector('[data-page-counter]');
      if (counter) meta.append(counter);
    } else if (reversing && outgoingMeta) meta.replaceWith(outgoingMeta);
    else if (!pages)
      meta.dispatchEvent(
        new CustomEvent('craft:read', { bubbles: true, detail: { url: content.canonical, views: t('次阅读') } }),
      );
    if (!initial) {
      address(p.url, p.title + ' · ' + homeTitle);
      // Wait until the turn settles. Do not warm a whole list or a direct visit.
      const next = matching[matching.indexOf(i) + 1];
      if (next !== undefined) window.setTimeout(() => {
        if (id === loadId && panel.open && !document.hidden) articles.warm(next);
      }, 800 / options.animation.turnSpeed);
    }
    outline.build();
    reader.scrollTop = Number(readKey('pos:' + p.url) || 0);
    reader.focus({ preventScroll: true });
    if (initial && location.hash) goToHash(location.hash.slice(1));
    trackProgress?.(prose);
  }
  if (early) fill(false);
  else turn(fill);
}
function closePanel() {
  if (!turns.defer(closePanel)) panel.close();
}
get('.close').onclick = closePanel;
function returnToList() {
  if (turns.defer(returnToList, titles, -1)) return;
  const current = book;
  saveScroll();
  turns.turn(reader, -1, () => {
    address(listPath, listTitle);
    list(screen, true);
    if (screen !== 'search')
      titles.querySelector<HTMLElement>('[data-read="' + current + '"]')?.focus({ preventScroll: true });
  }, true);
}
back.onclick = returnToList;
// Ctrl+K borrows the same dialog. Restore the underlying view without a second page view.
let resumeAfterSearch: (() => void) | undefined;
function searchFromPanel() {
  if (screen === 'search' && panel.dataset.view === 'reading') return returnToList();
  if (screen === 'search' && panel.dataset.view === 'listing') {
    bookIndex.setOpen(false);
    input.focus();
    return;
  }
  if (!resumeAfterSearch) {
    const view = panel.dataset.view!;
    const previous = {
      title: get('#panel-title').textContent!, path: location.pathname + location.search + location.hash,
      pageTitle: document.title, listPath, listTitle, screen, indexRow, selected, pageIndex, book,
      scroll: view === 'reading' ? categoryScroll : titles.scrollTop,
      indexOpen: bookIndex.isOpen(), indexScroll: chapters.scrollTop,
    };
    const article = view === 'reading' && reader.querySelector('.prose')
      ? { nodes: [...reader.childNodes], top: reader.scrollTop }
      : undefined;
    resumeAfterSearch = () => {
      resumeAfterSearch = undefined;
      listPath = previous.listPath;
      listTitle = previous.listTitle;
      address(previous.path, previous.pageTitle);
      if (view !== 'listing' && view !== 'reading') {
        screen = previous.screen;
        open(view, previous.title);
        if (view === 'friends') drawAtlas();
        if (view === 'notice') tickNotice();
        return;
      }
      input.value = '';
      fullText = undefined;
      chooseIndex(previous.indexRow);
      selected = previous.selected;
      pageIndex = previous.pageIndex;
      categoryScroll = previous.scroll;
      list(previous.screen, true);
      chapters.scrollTop = previous.indexScroll;
      if (previous.indexOpen) bookIndex.setOpen(true);
      if (view !== 'reading') return;
      if (!article) return void read(previous.book);
      selectPost(previous.book);
      reader.replaceChildren(...article.nodes);
      outline.build();
      reader.scrollTop = article.top;
      trackProgress?.(reader.querySelector<HTMLElement>('.prose')!);
      reader.focus({ preventScroll: true });
    };
  }
  saveScroll();
  listPath = '/posts/';
  listTitle = homeTitle;
  list('search');
}
// Keep the existing DOM and navigation state until the cover reaches the
// room. A second tap can then reopen the same page without another page view.
let resumePanel: (() => void) | undefined;
function clearPanel() {
  resumePanel = undefined;
  landingGroup = undefined;
  resumeAfterSearch = undefined;
  fullText = undefined;
  listPath = '/posts/';
  listTitle = homeTitle;
  trackProgress?.();
  outline.clear();
  book = -1;
}
panel.addEventListener('close', () => {
  if (panel.open) return;
  cancelSelection();
  const path = location.pathname + location.search + location.hash;
  const title = document.title;
  address('/', homeTitle);
  window.clearTimeout?.(uptimeTimer);
  lastStatic = '';
  last = undefined;
  scheduleFrame();
  turns.cancel();
  reader.removeAttribute('aria-busy');
  const indexOpen = bookIndex.isOpen();
  bookIndex.setOpen(false, false);
  saveScroll();
  if (anchored && !reduced.matches) {
    // The base camera is independent of the animation, including any user zoom or pan.
    flight = closeFlight(anchored, chart?.current() ?? wholeMap);
    resumePanel = () => {
      resumePanel = undefined;
      panel.inert = false;
      roomUI.classList.add('inspecting');
      panel.showModal();
      address(path, title);
      if (panel.dataset.view === 'friends') drawAtlas(anchored?.view);
      if (indexOpen) bookIndex.setOpen(true);
      else if (panel.dataset.view === 'reading' && reader.querySelector(':scope > .byline + p[aria-busy]')) void read(book);
      else if (panel.dataset.view === 'reading') reader.focus({ preventScroll: true });
      else get('.close').focus({ preventScroll: true });
    };
    if (flight.source === 'desk') {
      // Keep the actual article on the closing book until the ink fades.
      panel.inert = true;
      panel.classList.add('desk');
      measureDesk(flight);
    }
    roomUI.classList.add('approaching');
  }
  if (!flight) panel.classList.remove('desk');
  roomUI.classList.remove('inspecting');
  chart?.release();
  anchored = undefined;
  if (!flight) clearPanel();
  loadId++;
});
panel.addEventListener('click', (e) => {
  if (e.target === panel) closePanel();
});
reader.addEventListener('click', (e) => {
  const href = (e.target as Element).closest('a')?.getAttribute('href');
  if (href?.startsWith('#')) {
    e.preventDefault();
    goToHash(href.slice(1));
  }
});
// Hosts may supplement instant metadata matches with an asynchronous search index.
let searchRevision = 0;
input.oninput = () => {
  const revision = ++searchRevision;
  fullText = undefined;
  pageIndex = 0;
  renderList();
  const query = input.value.trim();
  if (!query || pages || typeof CustomEvent === 'undefined') return;
  const include = (urls: string[]) => {
    if (
      revision !== searchRevision ||
      pendingItem ||
      !panel.open ||
      screen !== 'search' ||
      panel.dataset.view !== 'listing' ||
      query !== input.value.trim()
    )
      return;
    fullText = new Set(urls.map((url) => decodeURI(new URL(url, location.href).pathname)));
    renderList();
  };
  input.dispatchEvent(new CustomEvent('craft:search', { detail: { query, include } }));
};
input.onkeydown = (e) => {
  if (e.key === 'Enter' && !e.isComposing) titles.querySelector<HTMLElement>('.item')?.click();
};
let destX = 0,
  destY = 0,
  destPan = 0,
  z = 1,
  focusX = 320,
  focusY = 180,
  target: Hit['id'] | undefined;
let flight: Flight | undefined;
const roomUI = get('.room');
let loading: ReturnType<typeof prepareWorld> | undefined = prepareWorld(roomUI, state.night, room.view);
const overview = get('.overview');
overview.onclick = reset;
let anchored: Opening | undefined;
type Camera = (unit: number, width: number, height: number) => { zoom: number; cx: number; cy: number };
let focus: { id: string; camera?: Camera; row?: number | 'all'; fromShelf: boolean } | undefined;
const shelfIndex = document.querySelector<HTMLButtonElement>('.shelf-index');
const panelButtons = all('.room [data-focus-panel]');
if (shelfIndex)
  shelfIndex.onclick = () => {
    const row = focus?.row;
    if (!flight && row !== undefined) list('row' + (row === 'all' ? 0 : row));
  };
for (const button of panelButtons)
  button.onclick = () => {
    if (!flight && focus && button.dataset.focusPanel === focus.id) showPanel(focus.id);
  };

function leaveFocus() {
  focus = undefined;
  delete roomUI.dataset.focus;
  if (shelfIndex) shelfIndex.hidden = true;
  for (const button of panelButtons) button.hidden = true;
}
function frameFocus() {
  if (!focus || !canvas.width || !canvas.height) return;
  if (focus.camera) {
    const view = focus.camera(scale(), canvas.width, canvas.height);
    z = view.zoom;
    focusX = view.cx;
    focusY = view.cy;
  }
  const row = focus.row;
  if (shelfIndex && row !== undefined)
    shelfIndex.textContent = t(row === 'all' ? '完整索引' : ['全部分类', '全部标签', '全部年份'][row]);
}
function focusRoom(id: string, camera: Camera, row?: number | 'all') {
  fade.cancel();
  const fromShelf = typeof row === 'number' && (focus?.row === 'all' || !!focus?.fromShelf);
  focus = { id, camera, row, fromShelf };
  roomUI.dataset.focus = id;
  if (shelfIndex) shelfIndex.hidden = row === undefined;
  for (const button of panelButtons) button.hidden = button.dataset.focusPanel !== id;
  destX = destY = destPan = 0;
  hoverAt(undefined, 0, 0);
  tooltip.hidden = toast.hidden = true;
  frameFocus();
}
function focusShelf(row: number | 'all') {
  if (!has('shelf')) return list('archive');
  focusRoom('shelf', (unit, w, h) => shelfCamera(row, unit, w, h, room.offset('shelf')), row);
}

// Measure once per trip, outside the render loop. The listing's inner grid
// and the wider article have different frames, especially on a rotated phone.
function measureDesk(trip: Flight) {
  const sheet = panel.dataset.view === 'listing' ? get('#listing') : paper;
  trip.deskPaper = {
    width: sheet.offsetWidth,
    height: sheet.offsetHeight,
    compact: panel.classList.contains('compact-book'),
  };
}

// During the last part of a desk zoom, project the real list over the miniature.
function drawFlight(opening: Opening) {
  room.draw(c, state, canvas.width, canvas.height, names, opening);
  if (room.desk) {
    panel.style.setProperty('--desk-projection', room.desk.transform);
    panel.style.setProperty('--desk-ink', String(room.desk.ink));
  }
}
function holdCamera(opening: Opening) {
  // Library.draw projects the temporary close-up over the room camera.
  anchored = opening;
  drawFlight(opening);
  badges();
}
function arrive(trip: Flight) {
  holdCamera({ ...trip, progress: 1, ratio });
  if (resumePanel) resumePanel();
  else if (trip.source === 'letter') {
    open('letter', trip.title);
    const sheet = get('#letter article');
    sheet.scrollTop = 0;
    sheet.focus({ preventScroll: true });
    const url = letter!.dataset.url!;
    if (books.some((p) => p.url === url)) remember(url);
  } else if (trip.source === 'map') {
    drawAtlas();
    open('friends', trip.title);
  } else if (trip.source === 'desk' && panel.classList.contains('desk')) {
    panel.inert = false;
    open('listing', labels.book);
  } else list(trip.mode, false, trip.selection);
  stopFlight();
}
function stopFlight() {
  if (!panel.open) {
    if (resumePanel) clearPanel();
    panel.classList.remove('desk');
    panel.inert = false;
  }
  flight = undefined;
  roomUI.classList.remove('approaching');
}
function fly(mode: string, row: number, title: string, spineId?: number) {
  fade.cancel();
  const source =
    mode === 'letter' ? 'letter' : mode === 'map' ? 'map' : mode === 'book' ? 'desk' : 'shelf';
  const spine = spineId === undefined ? undefined : room.spines[spineId];
  if (source === 'shelf' && !spine) {
    list(mode);
    return;
  }
  const trip: Flight = {
    source,
    night: state.night,
    view: source === 'map' ? chart?.fit(room.mapSize.vertical) : undefined,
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
  if (source === 'desk') {
    list(mode, false, -1, true);
    panel.inert = true;
    panel.style.setProperty('--desk-ink', '0');
    panel.classList.add('desk');
    measureDesk(trip);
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
const componentPanels = new Map(
  all('#panel .paper > section[data-component]').map((el) => [el.dataset.component!, el]),
);
const onOpen = new Map<string, () => void>();
for (const id of options.enabled) {
  const callback = components[id].setup?.({
    panel: componentPanels.get(id) ?? null,
    state,
    options,
    settings: options.components[id]?.settings ?? {},
  });
  if (callback) onOpen.set(id, callback);
}
function showPanel(id: string) {
  const section = componentPanels.get(id);
  if (!section) return;
  open(section.id, labels[id]);
  if (id === 'notice') tickNotice();
  onOpen.get(id)?.();
}
function act(id: Hit['id'] | string) {
  if (flight) return;
  if (typeof id === 'number') {
    const section = library.bindings[id];
    if (section) fly('row' + section.row, section.row, section.label, id);
    return;
  }

  if (id === 'window') {
    fade.begin(0.4);
    selectWindow(windows[(windows.indexOf(room.view) + 1) % windows.length]);
    tell(t(scenery[room.view].title), true);
    return;
  }
  if (/^row[0-2]$/.test(id) && has('shelf')) {
    const row = Number(id.slice(3));
    focusShelf(row);
    return;
  }
  if (!has(id)) return;
  const item = components[id];
  const label = labels[id];
  const show = () => showPanel(id);
  if (item.activate)
    item.activate({
      id,
      label,
      hint: hint(id),
      state,
      settings: options.components[id]?.settings ?? {},
      tell,
      open: show,
      switchLanguage() {
        const lang = nextLanguage(options.languages).tag;
        writeKey('language', lang);
        applyLanguage(lang);
        hintMinute = -1;
        applyLighting();
        tooltip.hidden = toast.hidden = true;
        frameFocus();
      },
      setNight(night) {
        fade.begin(0.56);
        state.night = night;
        applyLighting();
        writeKey('night', night ? '1' : '0');
      },
      list,
      fly,
      focus(cx, cy, width, height) {
        const [dx, dy] = room.offset(id);
        focusRoom(id, (unit, w, h) => ({
          cx: cx + dx,
          cy: cy + dy,
          zoom: Math.min(w / width, h / height) / unit,
        }));
      },
      focusShelf,
    });
  else show();
}
document.addEventListener('click', (e) => {
  const el = (e.target as Element).closest<HTMLElement>(
    '[data-act],[data-read],[data-index],[data-group]',
  );
  if (!el) return;
  if (el.tagName === 'A') {
    if (e.button > 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
  }
  if (el.dataset.read !== undefined) {
    if (el === pendingItem) return;
    cancelSelection();
    pendingItem = el;
    el.setAttribute('aria-busy', 'true');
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
    bookIndex.setOpen(false);
    selected = Number(el.dataset.group);
    pageIndex = 0;
    screen = 'shelf';
    input.value = '';
    filters.hidden = true;
    renderList();
  } else if (el.dataset.act) act(el.dataset.act);
});
function reset() {
  leaveFocus();
  anchored = undefined;
  z = 1;
  focusX = 320;
  focusY = 180;
  destPan = 0;
  destX = destY = 0;
}
// Escape unwinds one layer. The close and overview buttons remain direct exits.
function stepBack() {
  if (flight) {
    // Esc always goes back. A second Esc quickens the remaining return.
    if (flight.returning) flight.finishing = true;
    else reverseFlight(flight);
    return;
  }
  if (!panel.open) return focus?.fromShelf ? focusShelf('all') : reset();
  if (bookIndex.isOpen()) return bookIndex.setOpen(false);
  if (pendingItem) return cancelSelection();
  if (reader.hasAttribute('aria-busy')) {
    reader.removeAttribute('aria-busy');
    loadId++;
    return;
  }
  if (turns.undo() || outline.dismiss()) return;
  if (panel.dataset.view === 'reading') return returnToList();
  if (resumeAfterSearch) return resumeAfterSearch();
  closePanel();
}
// Also handle native dialog dismissal (e.g. a platform back gesture).
panel.addEventListener('cancel', (event) => {
  if (event.defaultPrevented || !event.cancelable) return;
  event.preventDefault();
  stepBack();
});
document.addEventListener('keydown', (e) => {
  if (loading || e.defaultPrevented || e.isComposing) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    if (!e.repeat) stepBack();
    return;
  }
  if (flight) return;
  if ((e.ctrlKey || e.metaKey) && e.key?.toLowerCase() === 'k' && has('search')) {
    e.preventDefault();
    if (panel.open) searchFromPanel();
    else act('search');
    return;
  }
  if (panel.open && (panel.dataset.view === 'music' || bookIndex.isOpen())) return;
  if (panel.open && panel.dataset.view === 'listing' && document.activeElement !== input) {
    if (e.key === 'ArrowRight') turnPage(1);
    if (e.key === 'ArrowLeft') turnPage(-1);
  }
  if (panel.open || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    leaveFocus();
    anchored = undefined;
  }
  if (e.key === '/' && has('search')) {
    e.preventDefault();
    act('search');
  } else if (e.key === 'ArrowLeft')
    destPan = clamp(focusX - 320 + destPan - 80, -limit(), limit()) - (focusX - 320);
  else if (e.key === 'ArrowRight')
    destPan = clamp(focusX - 320 + destPan + 80, -limit(), limit()) - (focusX - 320);
});
window.addEventListener('pagehide', saveScroll);
function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}
let initialPaint = true;
const header = get('header'), tools = get('header nav');
const projectPin = pins.find((pin) => pin.dataset.act === 'projects');
let toolbarLeft = 0, toolbarBottom = 0, pinWidth = 100, pinHeight = 34;
function measureControls() {
  toolbarLeft = header.offsetLeft + tools.offsetLeft;
  toolbarBottom = header.offsetTop + tools.offsetTop + tools.offsetHeight;
  if (projectPin?.offsetWidth) {
    pinWidth = projectPin.offsetWidth;
    pinHeight = projectPin.offsetHeight;
  }
  lastStatic = '';
}
let ratio = 1,
  layoutWidth = 0,
  layoutHeight = 0;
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
let lastStatic = '';
let rotated = false;
const touchScreen = matchMedia('(any-pointer: coarse)');
function size() {
  fade.cancel();
  turns.cancel();
  rotated = landscapeOnPhone(
    options.mobileLandscape,
    innerWidth,
    innerHeight,
    touchScreen.matches || (window.navigator?.maxTouchPoints ?? 0) > 0,
  );
  document.body.toggleAttribute('data-rotated', rotated);
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return;
  initialPaint = !!loading;
  lastStatic = '';
  bookIndex.resize(w, h);
  outline.resize(w);
  layoutWidth = w;
  layoutHeight = h;
  // Measure in room coordinates on resize, outside the parallax loop.
  measureControls();
  ratio = Math.min(2, Math.max(1, devicePixelRatio), 1800 / w, 1120 / h);
  canvas.width = Math.max(1, Math.round(w * ratio));
  canvas.height = Math.max(1, Math.round(h * ratio));
  const bookBox = bookSize(w, h, 1);
  panel.style.setProperty('--book-width', bookBox.targetW + 'px');
  panel.style.setProperty('--book-height', bookBox.targetH + 'px');
  room.mapSize = chartSize(w, h);
  if (flight?.source === 'desk') measureDesk(flight);
  if (flight?.source === 'map') flight.view = chart?.fit(room.mapSize.vertical);
  if (panel.open && panel.dataset.view === 'friends') {
    drawAtlas();
  }
  if (focus) {
    frameFocus();
    if (panel.open || flight) Object.assign(state, { zoom: z, cx: focusX, cy: focusY, pan: 0 });
  }
  if (anchored) holdCamera({ ...anchored, ratio });
  else if (panel.open) room.draw(c, state, canvas.width, canvas.height, names);
}
size();
window.addEventListener('resize', size);
touchScreen.addEventListener?.('change', size);
if (typeof ResizeObserver !== 'undefined') {
  const controls = new ResizeObserver(measureControls);
  controls.observe(tools);
  if (projectPin) controls.observe(projectPin);
  new ResizeObserver(() => {
    if (canvas.clientWidth !== layoutWidth || canvas.clientHeight !== layoutHeight) size();
  }).observe(canvas);
}
const pointer = { origin: 0, pan: 0, id: -1, drag: false };
function point(e: PointerEvent | WheelEvent) {
  return roomPoint(e.clientX, e.clientY, rotated, layoutHeight);
}
const clockHint = make('small');
let hintMinute = -1;
function updateClockHint() {
  const minute = Math.floor(Date.now() / 60000);
  if (minute === hintMinute) return;
  hintMinute = minute;
  clockHint.textContent = t('本地时间') + ' ' + new Date().toTimeString().slice(0, 5);
}
function hoverAt(id: Hit['id'] | undefined, x: number, y: number) {
  if (id !== target) {
    target = id;
    state.hover = typeof id === 'number' ? id : -1;
    state.pull = 0;
    const interactive = id !== undefined && !(typeof id === 'string' && components[id]?.decorative);
    canvas.style.cursor = interactive ? 'pointer' : limit() ? 'grab' : 'default';
    const message = typeof id === 'string' ? hint(id) : '';
    tooltip.hidden = id === undefined || (typeof id === 'string' && !message);
    if (typeof id === 'number') {
      const section = library.bindings[id];
      tooltip.replaceChildren(
        make('b', section.label),
        make('small', names[section.row] + ' · ' + postCount(section.items.length)),
      );
    } else if (id === 'clock') {
      updateClockHint();
      tooltip.replaceChildren(make('b', message), clockHint);
    } else if (id) tooltip.textContent = message;
  }
  if (!tooltip.hidden) {
    tooltip.style.left = clamp(x + 18, 8, layoutWidth - tooltip.offsetWidth - 8) + 'px';
    tooltip.style.top = clamp(y + 18, 8, layoutHeight - tooltip.offsetHeight - 8) + 'px';
  }
}
let flightTap: { trip: Flight; id: number; x: number; y: number } | undefined;
canvas.onpointerdown = (e) => {
  flightTap = undefined;
  if (flight) {
    if (e.button === 0) {
      flightTap = { trip: flight, id: e.pointerId, x: e.clientX, y: e.clientY };
      canvas.setPointerCapture(e.pointerId);
    }
    return;
  }
  pointer.origin = point(e).x;
  pointer.pan = focusX - 320 + destPan;
  pointer.drag = false;
  pointer.id = e.pointerId;
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = (e) => {
  if (panel.open || flight) return;
  const p = point(e);
  if (pointer.id === e.pointerId && Math.abs(p.x - pointer.origin) > 7 && limit() > 0)
    pointer.drag = true;
  if (pointer.drag && pointer.id === e.pointerId) {
    leaveFocus();
    anchored = undefined;
    destPan =
      clamp(pointer.pan + ((pointer.origin - p.x) * ratio) / (scale() * z), -limit(), limit()) -
      (focusX - 320);
    hoverAt(undefined, 0, 0);
    return;
  }
  if (options.parallax && !focus && e.pointerType !== 'touch') {
    destX = (p.x / layoutWidth) * 2 - 1;
    destY = (p.y / layoutHeight) * 2 - 1;
  }
  if (e.pointerType === 'mouse') {
    hoverAt(room.pick(p.x * ratio, p.y * ratio, true), p.x, p.y);
  }
};
canvas.onpointerup = (e) => {
  if (flightTap?.id === e.pointerId) {
    const tap = flightTap;
    flightTap = undefined;
    if (flight && flight === tap.trip && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 8)
      reverseFlight(flight);
    return;
  }
  if (pointer.id !== e.pointerId) return;
  pointer.id = -1;
  if (!pointer.drag && e.button === 0) {
    const p = point(e);
    const id = room.pick(p.x * ratio, p.y * ratio);
    if (id !== undefined) act(id);
    else if (focus || z > 1) reset();
  }
  pointer.drag = false;
};
canvas.onpointercancel = () => {
  flightTap = undefined;
  pointer.id = -1;
  pointer.drag = false;
};
canvas.onpointerleave = () => {
  if (flight) return;
  hoverAt(undefined, 0, 0);
  destX = destY = 0;
};
// Preserve the point beneath the fingers as their midpoint moves, in logical room coordinates.
type Point = { x: number; y: number };
let pinching = false;
function zoomRoom(from: Point, to: Point, factor: number) {
  fade.cancel();
  if (loading || panel.open) return;
  if (flight && !flight.returning) reverseFlight(flight);
  // A pinch interrupts a programmed focus move at the visible camera, not
  // the target it has yet to reach. Wheel deltas still accumulate smoothly.
  if (focus?.camera || (touching() && !pinching)) {
    z = state.zoom;
    focusX = state.cx;
    focusY = state.cy;
    destPan = state.pan;
  }
  pinching = touching();
  const old = z;
  z = clamp(z * factor, 1, Math.max(old, 4));
  if (z === 1) return reset();
  if (focus) focus.camera = undefined;
  const delta = (a: number, b: number, center: number) =>
    ((a * ratio - center) / old - (b * ratio - center) / z) / scale();
  const lx = limit();
  const ly = Math.max(0, 180 - canvas.height / (2 * scale() * z), Math.abs(focusY - 180));
  focusX = clamp(focusX + destPan + delta(from.x, to.x, canvas.width / 2), 320 - lx, 320 + lx);
  focusY = clamp(focusY + delta(from.y, to.y, canvas.height / 2), 180 - ly, 180 + ly);
  destPan = 0;
  hoverAt(undefined, 0, 0);
}
const touching = attachPinch(
  roomUI,
  point,
  () => {
    flightTap = undefined;
    pinching = false;
    pointer.id = -1;
    pointer.drag = false;
  },
  (from, to) => zoomRoom(from, to, to.distance / from.distance),
);
canvas.addEventListener(
  'wheel',
  (e) => {
    if (panel.open) return;
    e.preventDefault();
    const p = point(e);
    zoomRoom(p, p, Math.exp(-e.deltaY * 0.001));
  },
  { passive: false },
);
// Repeated writes to the hidden attribute invalidate styles even when its value is unchanged.
function hide(element: HTMLElement, hidden: boolean) {
  if (element.hidden !== hidden) element.hidden = hidden;
}
function badges() {
  hide(overview, !!flight || !!anchored || (!focus && z === 1 && !destPan));
  const place = (link: HTMLElement, rect?: { x: number; y: number; w: number; h: number }) => {
    hide(
      link,
      !rect ||
        !!flight ||
        !!anchored ||
        rect.x + rect.w <= 0 ||
        rect.x >= canvas.width ||
        rect.y + rect.h <= 0 ||
        rect.y >= canvas.height,
    );
    if (!rect || link.hidden) return;
    const x = rect.x / ratio,
      w = rect.w / ratio;
    link.style.transform = 'translate(' + x + 'px,' + rect.y / ratio + 'px)';
    link.style.width = w + 'px';
    link.style.height = rect.h / ratio + 'px';
    if (link.tagName === 'BUTTON') return;
    const pad = Math.min(125, 0.37 * layoutWidth) + 7;
    link.style.setProperty('--tip-x', clamp(x + w / 2, pad, layoutWidth - pad) - x + 'px');
  };
  projectArrows.forEach((button, i) => place(button, room.projectArrows[i]));
  projectLinks.forEach((link, i) => {
    // Fractional positions have no active links: don't open a moving neighbour by mistake.
    const slot = (i - room.rackPosition + projectLinks.length) % projectLinks.length;
    place(link, Number.isInteger(slot) ? room.projectSlots[slot] : undefined);
  });
  const shelf = room.hits.find((h) => h.id === 'shelf');
  signs.forEach((sign, row) => {
    if (!shelf) {
      hide(sign, true);
      return;
    }
    const unit = shelf.w / 171 / ratio;
    const x = shelf.x / ratio + (91.5 - 6) * unit;
    const y = shelf.y / ratio + (112 + row * 61 - 41) * unit;
    hide(sign, !has('shelf') || x < 0 || x > layoutWidth || y < 0 || y > layoutHeight);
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
      hide(pin, true);
      continue;
    }
    const x = (hit.x + hit.w / 2) / ratio,
      y = hit.y / ratio;
    const active = focus?.id === key;
    const anchor = y + (key === 'map' ? 10 : key === 'shelf' ? 12 : key === 'projects' ? 2 : -4);
    // A row close-up can crop the top rail. Keep its label reachable as a shortcut to the whole shelf.
    const rail = key === 'shelf' || key === 'projects';
    const edge = hit.x / ratio;
    const beside = active && key === 'shelf' && y < 0 && edge > 144 && edge < layoutWidth;
    const left = beside ? edge - 70 : active ? clamp(x, 62, layoutWidth - 62) : x;
    const top = beside
      ? layoutHeight * 0.28
      : active
        ? clamp(anchor, layoutWidth < 560 ? 68 : 32, layoutHeight - 78)
        : rail && layoutHeight <= 520 && anchor >= 12
          ? Math.max(55, anchor)
          : anchor;
    hide(
      pin,
      !!flight ||
        !!anchored ||
        (!active &&
          (!!focus ||
            x < 43 ||
            x > layoutWidth - 43 ||
            top < (rail && layoutHeight <= 520 ? 45 : key === 'projects' ? 28 : 60) ||
            top > layoutHeight - 67 ||
            state.zoom > 1.5)),
    );
    if (pin.hidden) continue;
    if (key === 'projects') {
      // Center above the frames. If the toolbar is close, slide along
      // the top edge before falling back to a side pointer.
      const rackLeft = (room.projectArrows[0]?.x ?? hit.x) / ratio;
      const gap = layoutHeight <= 520 ? 10 : 12;
      const above = Math.floor(y - gap);
      const half = pinWidth / 2;
      const slack = pin.classList.contains('beside') ? 5 : 0;
      const limit = above - pinHeight < toolbarBottom + 4 + slack ? toolbarLeft : layoutWidth;
      const center = Math.min(left, limit - half - 7);
      const side = (above < pinHeight + 4 + slack || center + half < rackLeft - 15 + slack) &&
        rackLeft > pinWidth + gap + 4;
      const px = side ? rackLeft - gap : Math.max(half + 4, center);
      const py = side ? y + hit.h / (2 * ratio) : above;
      const shift = side ? 0 : clamp(left - px, 0, half - 12);
      pin.style.setProperty('--pointer-shift', Math.round(shift) + 'px');
      pin.classList.toggle('beside', side);
      pin.style.transform =
        'translate(' + Math.round(px) + 'px,' + Math.round(py) + 'px) ' +
        (side ? 'translate(-100%,-50%)' : 'translate(-50%,-100%)');
      continue;
    }
    pin.classList.toggle('beside', beside);
    pin.style.transform =
      'translate(' + Math.round(left) + 'px,' + Math.round(top) + 'px) translate(-50%,-65%)';
  }
}
const moveX = cameraAxis(),
  moveY = cameraAxis(),
  moveZoom = cameraAxis(),
  movePan = cameraAxis();
let last: number | undefined;
let pending = false;
let uptimeTimer: number | undefined;
function tickNotice() {
  window.clearTimeout?.(uptimeTimer);
  if (!panel.open || panel.dataset.view !== 'notice' || document.hidden || options.started === undefined)
    return;
  updateUptime();
  uptimeTimer = window.setTimeout(tickNotice, 1000 - (Date.now() % 1000));
}
function scheduleFrame() {
  if (pending || document.hidden || panel.open) return;
  pending = true;
  requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => {
  tickNotice();
  if (!document.hidden) {
    last = undefined;
    scheduleFrame();
  }
});
// Run once after layout, translation, camera and the first hit boxes are ready.
function enterRoom() {
  if (!destination) return;
  if (destination.kind === 'post') {
    const index = books.findIndex((entry) => entry.url === destination.url);
    list('book', false, -1, true);
    void read(index, 0, landing);
  } else if (destination.kind === 'list') {
    const { row, label } = destination;
    const options = library.all[row ?? 0];
    let selection = label ? options.findIndex((group) => group.label === label) : -1;
    const exact = routeGroup(destination, books);
    if (exact && options[selection]?.items.join() !== exact.items.join()) {
      landingGroup = exact;
      selection = 0;
    }
    list(row === undefined ? 'book' : 'row' + row, false, selection);
  } else if (destination.kind === 'map' && chart) {
    act('map');
  } else {
    const page = get('#document-page article');
    page.append(landing.querySelector('.static-content')!, footer.cloneNode(true));
    open('document-page', landing.dataset.title || homeTitle);
  }
}
function frame(now: number) {
  pending = false;
  if (panel.open || document.hidden) return;
  scheduleFrame();
  const slow = reduced.matches;
  const weight = focus ? 0.32 : 1;
  const lookX = slow ? 0 : state.tilt ? state.tilt.x * weight : destX;
  const lookY = slow ? 0 : state.tilt ? state.tilt.y * weight : destY;
  // Render camera travel and foreground gestures on every display frame.
  // Cap idle scenery separately so a 60 Hz phone doesn't drop turns to 30 fps.
  const moving =
    flight ||
    loading ||
    fade.active() ||
    state.pan !== destPan ||
    state.zoom !== z ||
    state.cx !== focusX ||
    state.cy !== focusY ||
    !Number.isInteger(room.rackPosition) ||
    state.pet > 0 ||
    (state.hover !== -1 && state.pull < 0.99) ||
    Math.abs(state.mx - lookX) > 0.01 ||
    Math.abs(state.my - lookY) > 0.01;
  // Ambient effects are pixel-stepped. Leave the full refresh rate to interactions.
  if (last !== undefined && !moving && !slow && now - last < 1000 / 20 - 1) return;
  const dt = last === undefined ? 1 / 60 : Math.min(0.1, (now - last) / 1000);
  last = now;
  if (loading) {
    if (canvas.clientWidth !== layoutWidth || canvas.clientHeight !== layoutHeight) size();
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    if (initialPaint) {
      room.draw(c, state, canvas.width, canvas.height, names);
      badges();
      initialPaint = false;
    }
    if (loading(now, canvas, slow)) {
      loading = undefined;
      enterRoom();
      landing.replaceChildren();
      if (!destination && canvas.width / canvas.height < 1.38) tell(t('左右拖动，查看更多内容'));
    }
    return;
  }
  const ease = slow ? 1 : 1 - Math.exp(-dt * 7);
  // Hold tilt still while the reader is touching the scene. Focused props move less.
  if (!touching() || slow) {
    state.mx = Math.abs(lookX - state.mx) < 0.0001 ? lookX : state.mx + (lookX - state.mx) * ease;
    state.my = Math.abs(lookY - state.my) < 0.0001 ? lookY : state.my + (lookY - state.my) * ease;
  }
  if (!touching()) pinching = false;
  const direct = slow || pinching || pointer.drag;
  const travel = dt * options.animation.cameraSpeed;
  state.pan = movePan(state.pan, destPan, travel, direct);
  state.zoom = moveZoom(state.zoom, z, travel, direct);
  state.cx = moveX(state.cx, focusX, travel, direct);
  state.cy = moveY(state.cy, focusY, travel, direct);
  if (!slow) state.t += dt;
  // Freeze the exact pose captured at click until the book lands back on the desk.
  if (slow) state.bookTime = 0;
  else if (flight?.source !== 'desk') state.bookTime += dt;
  state.pet = Math.max(0, state.pet - dt * 0.65);
  if (flight) {
    const opening = slow ? undefined : flightFrame(flight, now, ratio, options.animation.cameraSpeed);
    if (opening) {
      drawFlight(opening);
      if (flight.returning) badges();
      return;
    }
    if (!flight.returning) {
      arrive(flight);
      return;
    }
    stopFlight();
  }
  if (target === 'clock' && !tooltip.hidden) updateClockHint();
  const pauseRack =
    overRack ||
    !!(document.activeElement && rack?.contains(document.activeElement)) ||
    (room.projectSlots.length > 0 &&
      room.projectSlots.every((r) => r.x >= canvas.width || r.x + r.w <= 0));
  room.rackPosition = carousel.tick(dt, pauseRack, slow);
  state.pull = slow ? 1 : state.pull + (1 - state.pull) * ease * 1.25;
  // Reduced motion freezes scene time. Repaint on input, layout changes and clock ticks only.
  if (slow) {
    const key = [
      room.view,
      room.rackPosition,
      document.documentElement.lang,
      Math.floor(Date.now() / 60000),
      state.night,
      state.hover,
      state.playing,
      state.pet,
      state.zoom,
      state.cx,
      state.cy,
      state.pan,
      focus?.id,
    ].join('|');
    if (key === lastStatic && !fade.active()) return;
    lastStatic = key;
  } else lastStatic = '';
  room.draw(c, state, canvas.width, canvas.height, names);
  fade.paint(dt);
  badges();
}
scheduleFrame();
