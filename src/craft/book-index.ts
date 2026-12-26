import { roomPoint } from './viewport';
import { compactBook } from './opening';

// On a short or narrow spread the index floats over the list, preserving its scroll and page.
export function attachBookIndex(panel: HTMLDialogElement) {
  const listing = panel.querySelector<HTMLElement>('#listing')!;
  const drawer = listing.querySelector<HTMLElement>('.index-leaf')!;
  const list = listing.querySelector<HTMLElement>('.list-leaf')!;
  const trigger = list.querySelector<HTMLButtonElement>('.show-index')!;
  const close = drawer.querySelector<HTMLButtonElement>('.hide-index')!;
  const shade = listing.querySelector<HTMLElement>('.index-shade')!;
  let compact = false;
  const isOpen = () =>
    compact && panel.dataset.view === 'listing' && panel.classList.contains('index-open');
  function setOpen(value: boolean, moveFocus = true) {
    const show = compact && value;
    panel.classList.toggle('index-open', show);
    trigger.setAttribute('aria-expanded', String(show));
    drawer.inert = compact && !show;
    list.inert = show;
    if (compact && moveFocus && panel.open) {
      const target = show
        ? (drawer.querySelector<HTMLElement>('.tabs [aria-pressed=true]') ?? close)
        : trigger;
      target.focus({ preventScroll: true });
    }
  }
  function resize(width: number, height: number) {
    const next = compactBook(width, height);
    if (next === compact) return;
    compact = next;
    panel.classList.toggle('compact-book', compact);
    setOpen(false, false);
  }
  trigger.onclick = () => setOpen(true);
  close.onclick = shade.onclick = () => setOpen(false);
  panel.addEventListener('cancel', (event) => {
    if (!isOpen()) return;
    event.preventDefault();
    setOpen(false);
  });

  // Measure swipes in the book's coordinate system on both native and CSS landscape.
  let origin: { x: number; y: number; id: number } | undefined;
  const point = (e: PointerEvent) => {
    const r = listing.getBoundingClientRect();
    return roomPoint(
      e.clientX - r.left,
      e.clientY - r.top,
      listing.ownerDocument.body.hasAttribute('data-rotated'),
      r.width,
    );
  };
  listing.addEventListener('pointerdown', (e) => {
    origin = undefined;
    if (!compact || e.pointerType !== 'touch' || !e.isPrimary) return;
    const p = point(e);
    if (isOpen() || p.x < 48) origin = { ...p, id: e.pointerId };
  });
  listing.addEventListener('pointercancel', () => {
    origin = undefined;
  });
  listing.addEventListener('pointerup', (e) => {
    if (origin?.id !== e.pointerId || !compact) return;
    const p = point(e);
    const dx = p.x - origin.x,
      dy = p.y - origin.y;
    origin = undefined;
    if (Math.abs(dx) < Math.max(38, Math.abs(dy) * 1.6) || (dx > 0) === isOpen()) return;
    setOpen(dx > 0);
    // Suppress a synthetic tap on the row the swipe started over.
    const cancel = (event: MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
    };
    listing.addEventListener('click', cancel, { capture: true, once: true });
    window.setTimeout(() => listing.removeEventListener('click', cancel, true), 0);
  });
  return { setOpen, resize, isOpen };
}
