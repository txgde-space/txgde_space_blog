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
    button.removeAttribute('class');
    button.removeAttribute('data-preview');
  }
  return copy;
}

export function bookTurns(reduced: MediaQueryList, speed = 1) {
  let finish: (() => void) | undefined;
  let openingProgress: number | undefined;
  const cancel = () => finish?.();
  reduced.addEventListener?.('change', cancel);

  function turn(content: HTMLElement, direction: number, render: () => void, resizeBook = false) {
    // Esc during an opening reverses the same fold from its current position.
    const reverse = direction < 0;
    const start = resizeBook && reverse ? 1 - (openingProgress ?? 1) : 0;
    cancel();
    if (start >= 0.99) return render();
    if (!direction || reduced.matches || !content.offsetWidth || !content.offsetHeight) return render();
    const section = content.closest('section')!;
    const page = section.parentElement!;
    const host = page.parentElement!;
    const width = page.offsetWidth,
      height = page.offsetHeight;
    const coverWidth = host.offsetWidth, coverHeight = host.offsetHeight;
    const curl = document.createElement('canvas');
    const c = curl.getContext('2d');
    if (!c) return render();
    const scale = Math.min(1.5, devicePixelRatio, 1500 / width);
    curl.width = Math.ceil(width * scale);
    curl.height = Math.ceil(height * scale);
    c.scale(scale, scale);
    curl.className = 'paper-curl';
    curl.setAttribute('aria-hidden', 'true');
    const scroll = ['article', '.chapter-links', '.titles', '.chapters', '.filters input'].map(
      (selector) => {
        const el = section.querySelector(selector);
        return { selector, top: el?.scrollTop, left: el?.scrollLeft };
      },
    );
    const old = departingPage(page, section, content);
    render();
    // Measure both layouts once in book coordinates, even on a rotated phone.
    // Fit the previous sheet to the new paper, then resize the whole cover
    // with a transform so long posts never reflow during the animation.
    const scaleX = coverWidth / host.offsetWidth, scaleY = coverHeight / host.offsetHeight;
    const bounds = {
      left: page.offsetLeft + 'px',
      top: page.offsetTop + 'px',
      width: width + 'px',
      height: height + 'px',
      transform: resizeBook ? 'scale(' + page.offsetWidth / width + ',' + page.offsetHeight / height + ')' : '',
    };
    Object.assign(old.style, bounds);
    Object.assign(curl.style, bounds);
    host.classList.add('turning');
    if (resizeBook && !reverse) host.classList.add('opening-post');
    host.append(old, curl);
    const interrupt = (event: MouseEvent) => {
      if (openingProgress !== undefined && (event.target as Element).closest('.back')) return;
      cancel();
    };
    host.addEventListener('click', interrupt, true);
    for (const { selector, top, left } of scroll) {
      const el = old.querySelector(selector);
      if (el && top) el.scrollTop = top;
      if (el && left) el.scrollLeft = left;
    }

    const night = document.documentElement.classList.contains('night');
    const duration = resizeBook ? (reverse ? 580 : 680) : section.id === 'listing' ? 600 : 710;
    let id = 0;
    const started = performance.now();
    const frame = (now: number) => {
      const t = Math.min(1, start + Math.max(0, now - started) * speed / duration);
      if (t === 1) return cancel();
      const eased = t * t * (3 - 2 * t);
      if (resizeBook) {
        if (!reverse) openingProgress = t;
        const x = scaleX + (1 - scaleX) * eased;
        const y = scaleY + (1 - scaleY) * eased;
        host.style.scale = x + ' ' + y;
      }
      old.style.clipPath = paintCurl(c, width, height, reverse ? 1 - eased : eased, night, reverse);
      id = requestAnimationFrame(frame);
    };
    finish = () => {
      finish = undefined;
      cancelAnimationFrame(id);
      openingProgress = undefined;
      if (resizeBook) host.style.removeProperty('scale');
      host.removeEventListener('click', interrupt, true);
      curl.remove();
      old.remove();
      host.classList.remove('turning', 'opening-post');
    };
    frame(started);
  }
  return { turn, cancel };
}
