import { paintCurl } from './paper-curl';

// Use the actual departing nodes, including their scroll position. The live page
// stays in the normal layout so the outline can be measured before the turn.
export function bookTurns(reduced: MediaQueryList) {
  let finish: (() => void) | undefined;
  const cancel = () => finish?.();
  reduced.addEventListener?.('change', cancel);

  function turn(content: HTMLElement, direction: number, render: () => void) {
    cancel();
    if (!direction || reduced.matches || !content.offsetWidth || !content.offsetHeight) return render();
    const page = content.closest<HTMLElement>('.reading-spread') ?? content;
    const host = page.parentElement!;
    const width = page.offsetWidth,
      height = page.offsetHeight;
    const curl = document.createElement('canvas');
    const c = curl.getContext('2d');
    if (!c) return render();
    const scale = Math.min(1.5, devicePixelRatio, 1500 / width);
    curl.width = Math.ceil(width * scale);
    curl.height = Math.ceil(height * scale);
    c.scale(scale, scale);
    curl.className = 'paper-curl';
    curl.setAttribute('aria-hidden', 'true');
    const old = page.cloneNode(false) as HTMLElement;
    const scroll = content.scrollTop;
    // Keep both pages the same width even when only one article has an outline.
    const oldContent = page === content ? old : (content.cloneNode(false) as HTMLElement);
    const nav = page.querySelector<HTMLElement>('.chapter-nav');
    const outlineScroll = nav?.querySelector('.chapter-links')?.scrollTop ?? 0;
    if (nav) old.append(nav.cloneNode(true));
    if (oldContent !== old) old.append(oldContent);
    old.inert = true;
    old.setAttribute('aria-hidden', 'true');
    old.removeAttribute('tabindex');
    old.classList.add('turned-paper');
    Object.assign(old.style, {
      left: page.offsetLeft + 'px',
      top: page.offsetTop + 'px',
      width: width + 'px',
      height: height + 'px',
    });
    oldContent.append(...content.childNodes);
    for (const node of old.querySelectorAll('[id]')) node.removeAttribute('id');
    render();
    Object.assign(curl.style, {
      left: old.style.left,
      top: old.style.top,
      width: old.style.width,
      height: old.style.height,
    });
    host.append(old, curl);
    oldContent.scrollTop = scroll;
    const links = old.querySelector<HTMLElement>('.chapter-links');
    if (links) links.scrollTop = outlineScroll;

    const forward = direction > 0;
    const sheet = forward ? old : page;
    const under = forward ? page : old;
    sheet.classList.add('turn-sheet');
    under.classList.add('turn-under');
    const night = document.documentElement.classList.contains('night');
    const duration = page === content ? 600 : 710;
    let id = 0;
    const started = performance.now();
    const frame = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - started) / duration));
      if (t === 1) return cancel();
      const eased = t * t * (3 - 2 * t);
      sheet.style.clipPath = paintCurl(c, width, height, forward ? eased : 1 - eased, night);
      id = requestAnimationFrame(frame);
    };
    finish = () => {
      finish = undefined;
      cancelAnimationFrame(id);
      sheet.style.removeProperty('clip-path');
      curl.remove();
      old.remove();
      sheet.classList.remove('turn-sheet');
      under.classList.remove('turn-under');
    };
    frame(started);
  }
  return { turn, cancel };
}
