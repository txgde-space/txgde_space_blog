import type { Theme } from './config';
import { t } from './i18n';
import { blockStart } from './viewport';

// Work with the rendered Markdown. Duplicate labels and headings without IDs
// retain distinct destinations because each button owns the actual heading node.
export function connectOutline(
  root: HTMLElement,
  reader: HTMLElement,
  options: Theme['options']['reader'],
  motion: MediaQueryList,
  saved: string | null,
  remember: (visible: boolean) => void,
) {
  const nav = root.querySelector<HTMLElement>('.chapter-nav')!;
  const entries = root.querySelector<HTMLElement>('.chapter-links')!;
  const toggle = root.querySelector<HTMLButtonElement>('.outline-toggle')!;
  let wideOpen = saved === null ? options.outlineOpen : saved !== '0';
  let headings: HTMLElement[] = [];
  let buttons: HTMLButtonElement[] = [];
  let current = -1;
  let compact = false;
  function sync(drawer = false) {
    const on = headings.length > 0 && (compact ? drawer : wideOpen);
    nav.hidden = !headings.length;
    nav.inert = !on;
    toggle.hidden = !headings.length;
    root.classList.toggle('outline-open', compact && on);
    toggle.setAttribute('aria-expanded', String(on));
    const label = t(on ? '收起目录' : '展开目录');
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    if (on && buttons[current]) reveal(buttons[current]);
  }
  function mark(index: number) {
    if (index === current) return;
    buttons[current]?.removeAttribute('aria-current');
    current = index;
    const button = buttons[index];
    if (!button) return;
    button.setAttribute('aria-current', 'location');
    if (!nav.inert) reveal(button);
  }
  function reveal(button: HTMLButtonElement) {
    const offset = blockStart(button) - blockStart(entries);
    if (offset < 0 || offset + button.offsetHeight > entries.clientHeight)
      entries.scrollTop += offset - entries.clientHeight / 3;
  }
  function track() {
    if (!headings.length || !reader.clientHeight) return;
    const top = blockStart(reader) + 32;
    let i = 0;
    if (reader.scrollTop > 0 && reader.scrollTop + reader.clientHeight >= reader.scrollHeight - 2)
      i = headings.length - 1;
    else
      for (let j = 1; j < headings.length && blockStart(headings[j]) <= top; j++) i = j;
    mark(i);
  }
  function clear() {
    headings = [];
    buttons = [];
    current = -1;
    entries.replaceChildren();
    sync();
  }
  function build() {
    clear();
    const sections = Array.from(
      reader.querySelectorAll<HTMLElement>('.prose :is(h1,h2,h3,h4,h5,h6)'),
    ).filter((h) => h.textContent?.trim());
    if (!sections.length) return;
    const levels = [...new Set(sections.map((h) => h.tagName))].sort();
    headings = [reader.querySelector<HTMLElement>('.headline')!, ...sections];
    sync();
    buttons = headings.map((heading, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      if (i && heading.tagName === levels[0]) button.className = 'major';
      button.textContent = i ? heading.textContent!.trim() : t('文章开头');
      button.style.setProperty('--depth', String(i ? levels.indexOf(heading.tagName) : 0));
      button.onclick = () => {
        if (compact) sync();
        reader.focus({ preventScroll: true });
        heading.scrollIntoView({ block: 'start', behavior: motion.matches ? 'instant' : 'smooth' });
        mark(i);
      };
      entries.append(button);
      return button;
    });
    entries.scrollTop = 0;
    mark(0);
    track();
  }
  function resize(width: number) {
    const next = width <= options.drawerWidth;
    if (next === compact) return;
    compact = next;
    root.classList.toggle('compact-outline', compact);
    sync();
  }
  toggle.onclick = () => {
    if (!compact) {
      wideOpen = !wideOpen;
      remember(wideOpen);
    }
    sync(nav.inert);
    track();
  };
  reader.addEventListener('scroll', track, { passive: true });
  reader.addEventListener('load', track, true);
  reader.addEventListener('pointerdown', () => {
    if (compact && !nav.inert) sync();
  });
  window.addEventListener('resize', track);
  function dismiss() {
    if (!root.classList.contains('outline-open')) return false;
    sync();
    toggle.focus({ preventScroll: true });
    return true;
  }
  return { build, clear, dismiss, resize };
}
