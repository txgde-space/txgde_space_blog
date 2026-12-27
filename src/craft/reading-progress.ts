import { t } from './i18n';

// Measure the scrollable article, including changes after images settle or
// the outline slides away. The room itself never scrolls.
export function readingProgress(reader: HTMLElement, button: HTMLButtonElement, reduced: MediaQueryList) {
  const value = button.querySelector('b')!;
  let current = -1;
  function update() {
    if (button.hidden || !reader.clientHeight) return;
    const end = reader.scrollHeight - reader.clientHeight;
    const top = Math.max(0, reader.scrollTop);
    const percent = top >= end - 1 ? 100 : Math.floor((100 * top) / end);
    if (percent === current) return;
    current = percent;
    value.textContent = percent + '%';
    button.setAttribute('aria-label', t('阅读进度 {percent}，回到顶部').replace('{percent}', value.textContent));
    button.style.setProperty('--read', value.textContent);
  }
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
  reader.addEventListener('scroll', update, { passive: true });
  reader.addEventListener('load', update, true);
  button.onclick = () => {
    reader.focus({ preventScroll: true });
    reader.scrollTo({ top: 0, behavior: reduced.matches ? 'instant' : 'smooth' });
  };
  return (body?: HTMLElement) => {
    observer?.disconnect();
    button.hidden = !body;
    current = -1;
    if (!body) return;
    observer?.observe(reader);
    observer?.observe(body);
    update();
  };
}
