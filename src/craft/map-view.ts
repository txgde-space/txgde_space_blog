import { roomPoint } from './viewport';
import { changeView, fitMap, wholeMap, type MapView } from './atlas';

type Point = [number, number];
type Size = { width: number; height: number; vertical: boolean };

// One camera for the terrain and all markers. Keep labels at a readable screen size.
export function attachChart(
  panel: HTMLElement,
  flags: HTMLElement[],
  coordinates: () => Point[],
  paint: (view: MapView) => void,
) {
  const root = panel.querySelector<HTMLElement>('#friends')!;
  const home = root.querySelector<HTMLElement>('.home-base')!;
  const plus = root.querySelector<HTMLButtonElement>('.zoom-in')!;
  const minus = root.querySelector<HTMLButtonElement>('.zoom-out')!;
  const fitButton = root.querySelector<HTMLButtonElement>('.fit-map')!;
  const center: Point = [0.5, 0.5];
  const pointers = new Map<number, Point>();
  const fit = (vertical: boolean) => fitMap(coordinates(), vertical);
  let view = wholeMap;
  let points: Point[] = [];
  let vertical = false;
  let compact = false;
  let dragged = false;
  let origin: Point = [0, 0];

  function show(next: MapView) {
    view = next;
    const { x, y, zoom } = view;
    const pos = (u: number, v: number) => (0.5 + (u - v) * zoom) * 100 + '%';
    paint(view);
    const place = (node: HTMLElement, [u, v]: Point) => {
      node.style.left = pos(u, x);
      node.style.top = pos(v, y);
    };
    place(home, center);
    flags.forEach((node, i) => {
      const point = points[i];
      place(node, point);
      // A raised flag directly south of home can obscure the site name.
      // Anchor it beside its village until zoom creates enough clearance.
      const dx = (point[0] - center[0]) * zoom;
      const dy = (point[1] - center[1]) * zoom;
      const beside = Math.abs(dx) < (vertical ? 0.32 : 0.11) && dy > 0 && dy < 0.29;
      node.classList.toggle('flag-left', beside && dx < 0);
      node.classList.toggle('flag-right', beside && dx >= 0);
      // Bias nearby labels away from the central name on small screens.
      const outward = compact && Math.abs(dx) < 0.21 && Math.abs(dy) < 0.14;
      node.style.setProperty('--label-x', outward ? (dx < 0 ? '-80%' : '-20%') : '-50%');
    });
    root.classList.toggle('compact', compact && zoom < 2.2);
    root.classList.toggle('crowded', flags.length > 10 && zoom < 2.8);
    minus.disabled = zoom <= 1;
    plus.disabled = zoom >= 6;
  }
  // Buttons glide to their destination. Direct gestures take over immediately
  // from the frame on screen, even half way through a reset.
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let destination: MapView | undefined;
  let frame: number | undefined;
  function stop() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
    destination = undefined;
  }
  function glide(to: MapView) {
    stop();
    // A long reset should not generate every chunk between the camera and home.
    if (reduced.matches || Math.max(Math.abs(to.x - view.x), Math.abs(to.y - view.y)) > 1)
      return show(to);
    const from = view;
    destination = to;
    const start = performance.now();
    function step(now: number) {
      const t = Math.max(0, (now - start) / 280);
      if (t >= 1 || reduced.matches) {
        stop();
        return show(to);
      }
      const mix = (a: number, b: number) => a + (b - a) * t * t * (3 - 2 * t);
      show({ x: mix(from.x, to.x), y: mix(from.y, to.y), zoom: mix(from.zoom, to.zoom) });
      frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
  }
  function release() {
    stop();
    pointers.clear();
    dragged = false;
    root.classList.remove('dragging');
  }
  function open(size: Size, restore?: MapView) {
    release();
    vertical = size.vertical;
    compact = flags.length > (vertical || size.height < 500 ? 2 : 4);
    panel.style.setProperty('--chart-width', size.width + 'px');
    panel.style.setProperty('--chart-height', size.height + 'px');
    points = coordinates();
    show(restore ?? fitMap(points, vertical));
  }
  function zoomAt(factor: number, p: Point) {
    stop();
    show(changeView(view, factor, p, p));
  }
  plus.onclick = () => glide(changeView(destination ?? view, 1.3, center, center));
  minus.onclick = () => glide(changeView(destination ?? view, 1 / 1.3, center, center));
  fitButton.onclick = () => glide(fitMap(points, vertical));
  function local([x, y]: Point): Point {
    const r = root.getBoundingClientRect();
    const rotated = root.ownerDocument.body.hasAttribute('data-rotated');
    const p = roomPoint(x - r.left, y - r.top, rotated, r.width);
    return [p.x / (rotated ? r.height : r.width), p.y / (rotated ? r.width : r.height)];
  }
  root.addEventListener(
    'wheel',
    (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 240 : 1;
      zoomAt(Math.exp(-e.deltaY * unit * 0.002), local([e.clientX, e.clientY]));
    },
    { passive: false },
  );
  const pair = () => {
    const [a, b = a] = pointers.values();
    const mid: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    return { mid: local(mid), distance: Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])) };
  };
  root.onpointerdown = (e) => {
    if (e.button !== 0 || (e.target as Element).closest('.chart-nav')) return;
    stop();
    if (!pointers.size) {
      origin = [e.clientX, e.clientY];
      dragged = false;
    } else dragged = true;
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    (e.target as Element).setPointerCapture?.(e.pointerId);
  };
  root.onpointermove = (e) => {
    if (!pointers.has(e.pointerId)) return;
    if (!dragged && Math.hypot(e.clientX - origin[0], e.clientY - origin[1]) < 5) return;
    dragged = true;
    root.classList.add('dragging');
    const prev = pair();
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    const next = pair();
    show(changeView(view, next.distance / prev.distance, prev.mid, next.mid));
  };
  root.onpointerup =
    root.onpointercancel =
    root.onlostpointercapture =
      (e: PointerEvent) => {
        pointers.delete(e.pointerId);
        if (!pointers.size) root.classList.remove('dragging');
      };
  root.ondragstart = (e) => e.preventDefault();
  root.addEventListener(
    'click',
    (e) => {
      if (dragged && e.detail && !(e.target as Element).closest('.chart-nav')) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );
  // Safari trackpads may send gesture events instead of ctrl+wheel.
  let lastScale = 1;
  root.addEventListener(
    'gesturestart',
    (e) => {
      e.preventDefault();
      lastScale = 1;
    },
    { passive: false },
  );
  root.addEventListener(
    'gesturechange',
    (e) => {
      e.preventDefault();
      const g = e as MouseEvent & { scale: number };
      if (pointers.size < 2 && g.scale > 0) zoomAt(g.scale / lastScale, local([g.clientX, g.clientY]));
      lastScale = g.scale;
    },
    { passive: false },
  );
  return { open, release, fit, current: () => view };
}
