// Work with the rendered Markdown. Duplicate labels and headings without IDs
// retain distinct destinations because each button owns the actual heading node.
export function connectOutline(root: HTMLElement, reader: HTMLElement) {
  const nav = root.querySelector<HTMLElement>('.chapter-nav')!;
  const entries = root.querySelector<HTMLElement>('.chapter-links')!;
  const toggle = root.querySelector<HTMLButtonElement>('.outline-toggle')!;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let headings: HTMLElement[] = [];
  let buttons: HTMLButtonElement[] = [];
  let current = -1;
  function expand(on: boolean) {
    root.classList.toggle('outline-open', on);
    toggle.setAttribute('aria-expanded', String(on));
    toggle.textContent = on ? '收起目录' : '目录';
  }
  function mark(index: number) {
    if (index === current) return;
    buttons[current]?.removeAttribute('aria-current');
    current = index;
    const button = buttons[index];
    if (!button) return;
    button.setAttribute('aria-current', 'location');
    const a = entries.getBoundingClientRect(),
      b = button.getBoundingClientRect();
    if (b.top < a.top || b.bottom > a.bottom) entries.scrollTop += b.top - a.top - a.height / 3;
  }
  function track() {
    if (!headings.length || !reader.clientHeight) return;
    const top = reader.getBoundingClientRect().top + 32;
    let i = 0;
    if (reader.scrollTop > 0 && reader.scrollTop + reader.clientHeight >= reader.scrollHeight - 2)
      i = headings.length - 1;
    else
      for (let j = 1; j < headings.length && headings[j].getBoundingClientRect().top <= top; j++) i = j;
    mark(i);
  }
  function clear() {
    expand(false);
    headings = [];
    buttons = [];
    current = -1;
    entries.replaceChildren();
    nav.hidden = toggle.hidden = true;
  }
  function build() {
    clear();
    const sections = Array.from(
      reader.querySelectorAll<HTMLElement>('.prose :is(h1,h2,h3,h4,h5,h6)'),
    ).filter((h) => h.textContent?.trim());
    if (!sections.length) return;
    const levels = [...new Set(sections.map((h) => h.tagName))].sort();
    headings = [reader.querySelector<HTMLElement>('.headline')!, ...sections];
    nav.hidden = toggle.hidden = false;
    buttons = headings.map((heading, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      if (i && heading.tagName === levels[0]) button.className = 'major';
      button.textContent = i ? heading.textContent!.trim() : '文章开头';
      button.style.setProperty('--depth', String(i ? levels.indexOf(heading.tagName) : 0));
      button.onclick = () => {
        expand(false);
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
  toggle.onclick = () => expand(!root.classList.contains('outline-open'));
  reader.addEventListener('scroll', track, { passive: true });
  reader.addEventListener('load', track, true);
  reader.addEventListener('pointerdown', () => expand(false));
  window.addEventListener('resize', track);
  return { build, clear };
}
