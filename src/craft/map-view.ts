import { anchors, changeView, fitMap, wholeMap, type MapView } from './atlas';

type Point = [number, number];
type Size = { width: number; height: number; vertical: boolean };

// One camera for the terrain and all markers. Keep labels at a readable screen size.
export function attachChart(panel: HTMLElement, flags: HTMLElement[]) {
  const root = panel.querySelector<HTMLElement>('#friends')!;
  const atlas = root.querySelector<HTMLCanvasElement>('#atlas')!;
  const home = root.querySelector<HTMLElement>('.home-base')!;
  const plus = root.querySelector<HTMLButtonElement>('.zoom-in')!;
  const minus = root.querySelector<HTMLButtonElement>('.zoom-out')!;
  const fitButton = root.querySelector<HTMLButtonElement>('.fit-map')!;
  const center: Point = [0.5, 0.5];
  const pointers = new Map<number, Point>();
  const fit = (vertical: boolean) => fitMap(anchors(flags.length, vertical), vertical);
  let view = wholeMap;
  let points: Point[] = [];
  let vertical = false;
  let dragged = false;
  let origin: Point = [0, 0];

  function show(next: MapView) {
    view = next;
    const { x, y, zoom } = view;
    const pos = (u: number, v: number) => (0.5 + (u - v) * zoom) * 100 + '%';
    atlas.style.width = atlas.style.height = zoom * 100 + '%';
    atlas.style.left = pos(0, x);
    atlas.style.top = pos(0, y);
    const place = (node: HTMLElement, [u, v]: Point) => {
      node.style.left = pos(u, x);
      node.style.top = pos(v, y);
    };
    place(home, center);
    flags.forEach((node, i) => place(node, points[i]));
    root.classList.toggle('compact', flags.length > (vertical ? 2 : 4) && zoom < 2.2);
    root.classList.toggle('crowded', flags.length > 10 && zoom < 2.8);
    minus.disabled = zoom <= 1;
    plus.disabled = zoom >= 6;
  }
  function release() {
    pointers.clear();
    dragged = false;
    root.classList.remove('dragging');
  }
  function open(size: Size, surface: HTMLCanvasElement) {
    release();
    vertical = size.vertical;
    panel.style.setProperty('--chart-width', size.width + 'px');
    panel.style.setProperty('--chart-height', size.height + 'px');
    points = anchors(flags.length, vertical);
    atlas.width = surface.width;
    atlas.height = surface.height;
    atlas.getContext('2d')!.drawImage(surface, 0, 0);
    show(fitMap(points, vertical));
  }
  const zoomAt = (factor: number, p = center) => show(changeView(view, factor, p, p));
  plus.onclick = () => zoomAt(1.3);
  minus.onclick = () => zoomAt(1 / 1.3);
  fitButton.onclick = () => show(fitMap(points, vertical));
  function local([x, y]: Point): Point {
    const r = root.getBoundingClientRect();
    return [(x - r.left) / r.width, (y - r.top) / r.height];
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
