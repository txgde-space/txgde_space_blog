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

export function bookTurns(reduced: MediaQueryList) {
  let finish: (() => void) | undefined;
  const cancel = () => finish?.();
  reduced.addEventListener?.('change', cancel);

  function turn(content: HTMLElement, direction: number, render: () => void) {
    cancel();
    if (!direction || reduced.matches || !content.offsetWidth || !content.offsetHeight) return render();
    const section = content.closest('section')!;
    const page = section.parentElement!;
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
    const bounds = {
      left: page.offsetLeft + 'px',
      top: page.offsetTop + 'px',
      width: width + 'px',
      height: height + 'px',
    };
    const scroll = ['article', '.chapter-links', '.titles', '.chapters', '.filters input'].map(
      (selector) => {
        const el = section.querySelector(selector);
        return { selector, top: el?.scrollTop, left: el?.scrollLeft };
      },
    );
    const old = departingPage(page, section, content);
    Object.assign(old.style, bounds);
    Object.assign(curl.style, bounds);
    render();
    host.classList.add('turning');
    host.append(old, curl);
    // A click on a tab or another turn should take effect immediately.
    host.addEventListener('click', cancel, true);
    for (const { selector, top, left } of scroll) {
      const el = old.querySelector(selector);
      if (el && top) el.scrollTop = top;
      if (el && left) el.scrollLeft = left;
    }

    const reverse = direction < 0;
    const night = document.documentElement.classList.contains('night');
    const duration = section.id === 'listing' ? 600 : 710;
    let id = 0;
    const started = performance.now();
    const frame = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - started) / duration));
      if (t === 1) return cancel();
      const eased = t * t * (3 - 2 * t);
      old.style.clipPath = paintCurl(c, width, height, reverse ? 1 - eased : eased, night, reverse);
      id = requestAnimationFrame(frame);
    };
    finish = () => {
      finish = undefined;
      cancelAnimationFrame(id);
      host.removeEventListener('click', cancel, true);
      curl.remove();
      old.remove();
      host.classList.remove('turning');
    };
    frame(started);
  }
  return { turn, cancel };
}
