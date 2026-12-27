import { paintCurl } from './paper-curl';

// Copy only the visible spread. Move the outgoing text rather than cloning a
// potentially long article or any of the other panels sharing this dialog.
export function departingPage(page: HTMLElement, section: HTMLElement, content: HTMLElement) {
  const copy = page.cloneNode(false) as HTMLElement;
  copy.inert = true;
  copy.setAttribute('aria-hidden', 'true');
  copy.classList.add('turned-paper');
  if (section.id === 'reading') {
    copy.classList.toggle('outline-open', !!page.closest('.outline-open'));
    const heading = page.querySelector('.binding')!.cloneNode(false) as HTMLElement;
    heading.append(page.querySelector('#panel-title')!.cloneNode(true));
    copy.append(heading);
  }

  const text = content.ownerDocument.createDocumentFragment();
  text.append(...content.childNodes);
  const spread = section.cloneNode(true) as HTMLElement;
  spread.querySelector(content.matches('article') ? 'article' : '.titles')!.append(text);
  copy.append(spread);
  for (const node of copy.querySelectorAll('[id]')) node.removeAttribute('id');
  for (const button of copy.querySelectorAll('.turn > button, .pagination > button')) {
    if (!button.classList.contains('read-progress')) button.removeAttribute('class');
    button.removeAttribute('data-preview');
  }
  return copy;
}

// Run once per axis. The list supplies the fold geometry and the reader
// supplies the inset, even when the two covers have different padding.
export function turnAxis(from: number, to: number, coverFrom: number, coverTo: number, returning: boolean) {
  const scale = coverFrom / coverTo;
  const fold = returning ? to : from;
  const fit = returning ? from / scale : to;
  return { scale, fold, fit, inset: (to - fit) / 2 };
}

export function bookTurns(reduced: MediaQueryList, speed = 1) {
  let finish: (() => void) | undefined;
  type Turn = {
    content: HTMLElement;
    direction: number;
    resizeBook: boolean;
    progress: number;
    scrollTop: number;
    undo?: () => void;
    next?: () => void;
    finishing?: boolean;
  };
  let active: Turn | undefined;
  const cancel = () => finish?.();
  reduced.addEventListener?.('change', cancel);

  // Reversals take over the current fold. A different action gets the next
  // spread after a short settle, without discarding a half-painted page.
  function defer(next: () => void, content?: HTMLElement, direction = 0) {
    if (!active || (active.content === content && active.direction === -direction)) return false;
    active.next = next;
    return true;
  }

  function undo() {
    if (!active?.undo) return false;
    active.undo();
    return true;
  }

  function turn(
    content: HTMLElement, direction: number, render: (reversing: boolean) => void, resizeBook = false,
    undoTurn?: () => void,
  ) {
    const reverse = direction < 0;
    const previous = active?.direction === -direction && active.resizeBook === resizeBook &&
      (resizeBook || active.content === content) ? active : undefined;
    const start = previous ? 1 - previous.progress : 0;
    const scrollTop = content.scrollTop;
    const show = () => {
      render(!!previous);
      if (previous && !resizeBook) content.scrollTop = previous.scrollTop;
    };
    cancel();
    if (start >= 0.99 || !direction || reduced.matches || !content.offsetWidth || !content.offsetHeight)
      return show();
    const section = content.closest('section')!;
    const page = section.parentElement!;
    const host = page.parentElement!;
    const width = page.offsetWidth,
      height = page.offsetHeight;
    const coverWidth = host.offsetWidth, coverHeight = host.offsetHeight;
    const curl = document.createElement('canvas');
    const c = curl.getContext('2d');
    if (!c) return show();
    curl.className = 'paper-curl';
    curl.setAttribute('aria-hidden', 'true');
    const scroll = ['article', '.chapter-links', '.titles', '.chapters', '.filters input'].map(
      (selector) => {
        const el = section.querySelector(selector);
        return { selector, top: el?.scrollTop, left: el?.scrollLeft };
      },
    );
    const old = departingPage(page, section, content);
    host.classList.add('turning');
    show();
    // Measure both layouts once in book coordinates, even on a rotated phone.
    // Fit the previous sheet to the new paper, then resize the whole cover
    // with a transform so long posts never reflow during the animation.
    const returning = resizeBook && reverse;
    const x = turnAxis(width, page.offsetWidth, coverWidth, host.offsetWidth, returning);
    const y = turnAxis(height, page.offsetHeight, coverHeight, host.offsetHeight, returning);
    const foldWidth = x.fold, foldHeight = y.fold;
    // This layer contains only the shaded fold. Keep text at native resolution.
    const scale = Math.min(devicePixelRatio, 1.25, Math.sqrt(1_400_000 / (foldWidth * foldHeight)));
    curl.width = Math.ceil(foldWidth * scale);
    curl.height = Math.ceil(foldHeight * scale);
    c.scale(scale, scale);
    const bounds = (w: number, h: number) => ({
      left: page.offsetLeft + x.inset + 'px',
      top: page.offsetTop + y.inset + 'px',
      width: w + 'px',
      height: h + 'px',
      transform: resizeBook ? 'scale(' + x.fit / w + ',' + y.fit / h + ')' : '',
    });
    Object.assign(old.style, bounds(width, height));
    Object.assign(curl.style, bounds(foldWidth, foldHeight));
    const tab = resizeBook ? page.querySelector<HTMLButtonElement>('.back') : null;
    if (tab) {
      host.classList.add('turning-post');
      tab.hidden = false;
      tab.inert = reverse;
    }
    const row = returning ? page.querySelector('.titles .item:focus') : null;
    row?.classList.add('returning-to');
    host.append(old, curl);
    const interrupt = (event: MouseEvent) => {
      const target = event.target as Element;
      if (target === host || target.closest('.back, .close, .turn button, .pagination button, .returning-to')) return;
      if (target.closest('button, a, input')) cancel();
      else current.finishing = true;
    };
    host.addEventListener('click', interrupt, true);
    for (const { selector, top, left } of scroll) {
      const el = old.querySelector(selector);
      if (el && top) el.scrollTop = top;
      if (el && left) el.scrollLeft = left;
    }

    const night = document.documentElement.classList.contains('night');
    const duration = resizeBook ? 680 : section.id === 'listing' ? 600 : 710;
    let id = 0;
    const current: Turn = {
      content, direction, resizeBook, progress: start, scrollTop, undo: previous ? undefined : undoTurn,
    };
    active = current;
    let last = performance.now();
    const frame = (now: number) => {
      const ms = current.next || current.finishing ? Math.min(120, duration / speed) : duration / speed;
      const t = Math.min(1, current.progress + Math.max(0, now - last) / ms);
      current.progress = t;
      last = now;
      if (t >= 1 - 1e-8) {
        cancel();
        return current.next?.();
      }
      const progress = reverse ? 1 - t : t;
      const fold = progress * progress * (3 - 2 * progress);
      if (resizeBook) {
        const travel = reverse ? 1 - fold : fold;
        const sx = x.scale + (1 - x.scale) * travel;
        const sy = y.scale + (1 - y.scale) * travel;
        host.style.scale = sx + ' ' + sy;
        if (tab) {
          const ink = Math.min(1, Math.max(0, (progress * duration - 360) / 180));
          tab.style.opacity = String(ink);
          tab.style.translate = '0 ' + 4 * (1 - ink) + 'px';
        }
      }
      old.style.clipPath = paintCurl(c, foldWidth, foldHeight, fold, night, reverse);
      id = requestAnimationFrame(frame);
    };
    finish = () => {
      finish = undefined;
      cancelAnimationFrame(id);
      active = undefined;
      if (resizeBook) host.style.removeProperty('scale');
      if (tab) {
        tab.hidden = reverse;
        tab.inert = false;
        tab.style.removeProperty('opacity');
        tab.style.removeProperty('translate');
      }
      host.removeEventListener('click', interrupt, true);
      row?.classList.remove('returning-to');
      curl.remove();
      old.remove();
      host.classList.remove('turning', 'turning-post');
    };
    frame(last);
  }
  return { turn, cancel, defer, undo };
}
