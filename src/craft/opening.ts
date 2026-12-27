import { wholeMap, type MapView } from './atlas.ts';
import type { State } from './scene.ts';

// Keep the animated leaf and the interactive book on the same side of the breakpoint.
export const compactBook = (width: number, height: number) => width <= 960 || height <= 480;

// Outer dimensions of the listing dialog, including its frame (craft.css).
export function bookSize(w: number, h: number, ratio: number) {
  return {
    targetW: Math.min(w * 0.97, 1200 * ratio),
    targetH: Math.min(h * 0.89 + 28 * ratio, 828 * ratio, h * 0.96),
  };
}

export type Opening = {
  source: 'desk' | 'shelf' | 'map' | 'letter';
  spine?: { id: number; x: number; y: number; w: number; h: number; colors: string[] };
  hoverPull?: number;
  deskPaper?: { width: number; height: number; compact: boolean };
  view?: MapView;
  returning?: boolean;
  night?: boolean;
  progress: number;
  ratio: number;
  row: number;
  title: string;
};
export type Flight = Omit<Opening, 'ratio' | 'progress'> & {
  mode: string;
  selection: number;
  progress?: number;
  lastFrame?: number;
  finishing?: boolean;
};
const durations = { letter: [1080, 720], map: [1150, 540], desk: [920, 1050], shelf: [1210, 850] };
export function flightFrame(flight: Flight, now: number, ratio: number, speed = 1): Opening | undefined {
  // Advance from the last painted pose. Reversing never resets either the
  // camera or the prop, even when the two directions have different speeds.
  const elapsed = Math.max(0, now - (flight.lastFrame ?? now));
  flight.lastFrame = now;
  const duration = durations[flight.source][flight.returning ? 1 : 0] / speed;
  const step = elapsed / (flight.finishing ? Math.min(150, duration) : duration);
  const from = flight.progress ?? (flight.returning ? 1 : 0);
  const progress = from + (flight.returning ? -step : step);
  flight.progress = progress;
  if (flight.returning ? progress <= 1e-8 : progress >= 1 - 1e-8) return;
  return { ...flight, progress, ratio };
}
export function reverseFlight(flight: Flight) {
  flight.progress ??= flight.returning ? 1 : 0;
  flight.returning = !flight.returning;
  flight.finishing = false;
}
export function closeFlight({ source, row, spine, title, night }: Opening, view: MapView): Flight {
  return {
    source,
    row,
    spine,
    title,
    night,
    selection: -1,
    mode: '',
    returning: true,
    view: source === 'map' ? view : undefined,
  };
}
type Ctx = CanvasRenderingContext2D;
type Point = [number, number];
type Project = (layer: number, x: number, y: number) => Point;
type Surface = (u: number, v: number) => Point;
const blend = (a: number, b: number, t: number) => a + (b - a) * t;
function ease(n: number, start: number, end: number) {
  const t = Math.min(1, Math.max(0, (n - start) / (end - start)));
  return t * t * (3 - 2 * t);
}
function shape(c: Ctx, color: string, ...points: Point[]) {
  c.fillStyle = color;
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.closePath();
  c.fill();
}
function patch(c: Ctx, s: Surface, u: number, v: number, w: number, h: number, color: string) {
  shape(c, color, s(u, v), s(u + w, v), s(u + w, v + h), s(u, v + h));
}
// The miniature, its hit area and camera share the same world coordinates.
export const wallMap = { x: 504, y: 119, w: 100, h: 62 };

export function chartSize(width: number, height: number) {
  const vertical = width < 720 && height >= width;
  const w = vertical
    ? Math.min(width * 0.95, height * 0.56)
    : Math.min(width * 0.95, height * 1.53, 1280);
  return { vertical, width: w, height: w * (vertical ? 175 / 110 : 128 / 218) };
}

// Draw from the very same pixels as the wall chart. Unroll the cropped ends on narrow screens.
export function chartSurface(
  c: Ctx,
  terrain: HTMLCanvasElement,
  x: number,
  y: number,
  w: number,
  h: number,
  view: MapView = wholeMap,
) {
  const sw = terrain.width / view.zoom;
  const sh = Math.min(terrain.height / view.zoom, (sw * h) / w);
  c.drawImage(
    terrain,
    terrain.width * view.x - sw / 2,
    terrain.height * view.y - sh / 2,
    sw,
    sh,
    x,
    y,
    w,
    h,
  );
}
export function liftChart(c: Ctx, terrain: HTMLCanvasElement, m: Opening, scale: number, center: Point) {
  const t = ease(m.progress, 0.4, 1);
  if (t === 0) return;
  const { width, height } = c.canvas;
  const final = chartSize(width / m.ratio, height / m.ratio);
  const w = blend((wallMap.w - 8) * scale, final.width * m.ratio, t);
  const h = blend((wallMap.h - 8) * scale, final.height * m.ratio, t);
  const x = blend(center[0], width / 2, t) - w / 2;
  const y = blend(center[1], height / 2, t) - h / 2;
  c.fillStyle = 'rgba(22,10,24,' + 0.61 * t + ')';
  c.fillRect(0, 0, width, height);
  c.save();
  c.globalAlpha = t;
  c.fillStyle = '#12081388';
  c.fillRect(x - 3, y + 6, w + 6, h + 4);
  c.restore();
  const target = m.view ?? wholeMap;
  const zoom = blend(1, target.zoom, t);
  const bound = 0.5 / zoom;
  const centerAt = (v: number) => Math.min(1 - bound, Math.max(bound, blend(0.5, v, t)));
  c.save();
  c.globalAlpha = ease(t, 0, 0.09);
  paintChartView(
    c,
    terrain,
    { x: centerAt(target.x), y: centerAt(target.y), zoom },
    m.ratio,
    !!m.night,
    [x, y, w, h],
  );
  c.restore();
}

// The last frame and all interactive pan/zoom updates use the same canvas and tint.
export function paintChartView(
  c: Ctx,
  terrain: HTMLCanvasElement,
  view: MapView,
  ratio: number,
  night: boolean,
  rect?: [number, number, number, number],
) {
  const { width, height } = c.canvas;
  const size = chartSize(width / ratio, height / ratio);
  const [x, y, w, h] = rect ?? [
    (width - size.width * ratio) / 2,
    (height - size.height * ratio) / 2,
    size.width * ratio,
    size.height * ratio,
  ];
  c.save();
  chartSurface(c, terrain, x, y, w, h, view);
  if (night) {
    c.fillStyle = '#10132940';
    c.fillRect(x, y, w, h);
  }
  c.strokeStyle = night ? '#b78552' : '#ffdf98';
  c.lineWidth = 3 * ratio;
  c.strokeRect(x, y, w, h);
  c.restore();
}

// Fit the complete case including its plinth, or frame one row from book tops to plaque.
// Width limits keep the outer spines reachable on portrait screens.
export function shelfCamera(
  row: number | 'all', scale: number, width: number, height: number, [dx, dy] = [0, 0],
) {
  const whole = row === 'all';
  const unit = Math.min(width / (whole ? 194 : 158), height / (whole ? 280 : 190));
  return {
    zoom: unit / scale,
    cx: Math.max(91.5 + dx, width / (2 * unit) - 300),
    cy: Math.max((whole ? 153 : 88 + row * 61) + dy, height / (2 * unit) - 140),
  };
}

// Move the camera through the original scene, retaining the current pan and zoom at takeoff.
export function cameraFor(
  state: State, m: Opening, scale: number, w: number, h: number, [dx, dy] = [0, 0],
) {
  if (m.source === 'letter') {
    const t = ease(m.progress, 0, 0.43);
    const zoom = Math.max(1.15, Math.min(2.15, w / (scale * 193)));
    return {
      ...state,
      zoom: blend(state.zoom, zoom, t),
      cx: blend(state.cx + state.pan, Math.min(548 + dx, 733 - w / (2 * scale * zoom)), t),
      cy: blend(state.cy, Math.min(302 + dy, 409 - h / (2 * scale * zoom)), t),
      pan: 0,
      mx: state.mx * (1 - t),
      my: state.my * (1 - t),
      hover: -1,
    };
  }
  const desk = m.source === 'desk';
  const map = m.source === 'map';
  const t = ease(m.progress, 0, map || desk ? 0.55 : 0.32);
  const targetZoom = map
    ? Math.max(1.12, Math.min(2.25, w / (scale * 175)))
    : desk
      ? Math.max(1.05, Math.min(2.3, w / (scale * 265)))
      : 1.84;
  const halfW = w / (2 * scale * targetZoom);
  const halfH = h / (2 * scale * targetZoom);
  const spot = m.spine;
  const x = map
    ? Math.min(wallMap.x + dx + wallMap.w / 2, 722 - halfW)
    : desk
      ? 316 + dx
      : Math.max((spot ? spot.x + spot.w / 2 : 92) + dx, halfW - 80);
  const y = map
    ? Math.max(wallMap.y + dy + wallMap.h / 2, halfH - 50)
    : desk
      ? Math.min(271 + dy, 404 - halfH)
      : Math.max((spot ? spot.y + spot.h / 2 : 84 + m.row * 61) + dy, halfH - 50);
  return {
    ...state,
    zoom: blend(state.zoom, targetZoom, t),
    cx: blend(state.cx + state.pan, x, t),
    cy: blend(state.cy, y, t),
    pan: 0,
    mx: state.mx * (1 - t),
    my: state.my * (1 - t),
    hover: -1,
  };
}

// The books share one staggered sequence, played backwards on the return flight.
export function pageTurns(t: number, count: number, start: number, gap: number, duration: number) {
  return Array.from({ length: count }, (_, i) => {
    const at = start + i * gap;
    return ease(t, at, at + duration);
  });
}

// The lower corner leads the upper edge. Interior strips lag behind the
// free edge, then both flatten as the leaf reaches the opposite side.
export function paperAngle(angle: number, u: number, v: number) {
  return angle + Math.sin(angle) * (0.42 * (v - 0.5) * u - 0.68 * (1 - u));
}

// Project a hinged leaf in strips. Paper bends behind the rigid cover as it turns.
function leaf(
  c: Ctx,
  progress: number,
  width: number,
  height: number,
  leftWidth: number,
  cover: boolean,
  m: Opening,
) {
  const angle = progress * Math.PI;
  const side = blend(width, leftWidth, ease(progress, 0.4, 0.64));
  const s: Surface = (u, v) => {
    const a = cover ? angle : paperAngle(angle, u, v);
    const z = Math.sin(a) * u;
    const k = 1 / (1 - z * 0.126);
    return [side * u * Math.cos(a) * k, ((v - 0.5) * height - z * height * 0.025) * k];
  };
  const face = progress < 0.5;
  if (cover && face) {
    const colors =
      m.spine?.colors ??
      [
        ['#183751', '#235777', '#317495'],
        ['#44315c', '#674675', '#835b91'],
        ['#68212b', '#913638', '#b04c39'],
      ][m.row];
    patch(c, s, 0, 0, 1, 1, '#351e23');
    patch(c, s, 0.012, 0.009, 0.978, 0.98, colors[0]);
    patch(c, s, 0.05, 0.025, 0.91, 0.94, colors[1]);
    patch(c, s, 0.09, 0.06, 0.83, 0.87, '#d39e4d');
    patch(c, s, 0.098, 0.067, 0.814, 0.856, colors[1]);
    patch(c, s, 0.027, 0.026, 0.014, 0.94, colors[2]);
    for (const u of [0.061, 0.85])
      for (const v of [0.034, 0.88]) {
        patch(c, s, u, v, 0.1, 0.078, '#fbd37c');
        patch(c, s, u + 0.02, v + 0.016, 0.06, 0.046, '#bc6b30');
        patch(c, s, u + 0.04, v + 0.026, 0.025, 0.021, '#ffe4a5');
      }
    for (const [r, color] of [
      [0.205, '#431f25'],
      [0.183, '#ffd67c'],
      [0.14, '#975021'],
      [0.113, '#ffe996'],
      [0.079, '#348786'],
      [0.046, '#89ecce'],
    ] as const)
      shape(
        c,
        color,
        s(0.5 - r, 0.35),
        s(0.5, 0.35 - r * 0.8),
        s(0.5 + r, 0.35),
        s(0.5, 0.35 + r * 0.8),
      );
    patch(c, s, 0.16, 0.55, 0.68, 0.16, '#ffdb86');
    patch(c, s, 0.17, 0.558, 0.66, 0.143, colors[0]);
    const [x, y] = s(0.5, 0.626);
    c.save();
    c.translate(x, y);
    c.scale(Math.max(0.01, Math.cos(angle)), 1);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#fff0be';
    c.font = 'bold ' + Math.min(width * 0.118, height * 0.082) + 'px "Noto Sans CJK SC",sans-serif';
    c.fillText(m.title, 0, 0, width * 0.6);
    c.restore();
    return;
  }
  if (cover) {
    patch(c, s, 0, 0, 1, 1, '#6f3022');
    patch(c, s, 0, 0.012, 0.975, 0.97, '#dda95d');
  }
  const bands = cover ? 1 : 22;
  for (let j = 0; j < bands; j++) {
    const u = j / bands;
    const light = Math.sin(angle) * (0.5 + 0.5 * Math.cos(5 * u + angle));
    const tint = m.night
      ? 'rgb(' + Math.round(57 + light * 41) + ',' + Math.round(42 + light * 20) + ', 42)'
      : 'rgb(' +
        Math.round(255 - 22 * light) +
        ',' +
        Math.round(233 - 66 * light) +
        ',' +
        Math.round(184 - 87 * light) +
        ')';
    patch(
      c,
      s,
      u * (cover ? 0.955 : 1),
      cover ? 0.024 : 0,
      cover ? 0.955 : 1 / bands + 0.9 / side,
      cover ? 0.946 : 1,
      tint,
    );
  }
  if (!cover && progress < 0.96) {
    for (let i = 0; i < 7; i++)
      patch(
        c,
        s,
        0.14,
        0.2 + i * 0.096,
        i === 6 ? 0.34 : 0.62 + (i % 3) * 0.05,
        0.017,
        m.night ? '#fcce8144' : '#a861282e',
      );
  }
}
function pageBase(c: Ctx, x: number, w: number, h: number, left: boolean, night = false) {
  const y = -h / 2;
  c.fillStyle = '#502725';
  c.fillRect(x - 3, y - 3, w + 6, h + 12);
  c.fillStyle = '#984025';
  c.fillRect(x - 2, y - 2, w + 4, h + 8);
  c.fillStyle = '#d69c50';
  c.fillRect(x, y, w, h + 4);
  c.fillStyle = night ? '#35272a' : '#ffe9b8';
  c.fillRect(x, y, w, h);
  const shadow = c.createLinearGradient(left ? x + w : x, 0, left ? x : x + w, 0);
  shadow.addColorStop(0, '#86442087');
  shadow.addColorStop(0.12, '#d9944110');
  shadow.addColorStop(0.93, '#d9944100');
  shadow.addColorStop(1, '#d1974355');
  c.fillStyle = shadow;
  c.fillRect(x, y, w, h);
}
export function drawOpening(
  c: Ctx,
  m: Opening,
  scale: number,
  project: Project,
  paintSpine: (id: number) => void,
) {
  const t = m.progress,
    w = c.canvas.width,
    h = c.canvas.height;
  const size = bookSize(w, h, m.ratio);
  const pageW = size.targetW - 18 * m.ratio;
  const pageH = size.targetH - 28 * m.ratio;
  const mobile = compactBook(w / m.ratio, h / m.ratio);
  const settle = ease(t, 0.73, 1);
  const split = blend(0.5, mobile ? 0.5 : 0.36, settle);
  const cover = ease(t, 0.61, 0.9);
  const rise = ease(t, 0.24, 0.655);
  // Pull the bound edge straight out of its slot before rotating the cover into view.
  const slot = m.spine;
  const pull = ease(t, 0.06, 0.305);
  const hover = (m.hoverPull ?? 0) * 0.018 * (1 - pull);
  const spineX = slot ? slot.x + slot.w / 2 : 92;
  const spineY = slot ? slot.y + slot.h / 2 : 84 + m.row * 61;
  const turn = (ease(t, 0.24, 0.54) * Math.PI) / 2;
  const [sx, sy] = project(
    1.19,
    spineX + (spineX - 320) * hover - 9 * pull,
    spineY + (spineY - 154) * hover - 3 * pull,
  );
  const dim = ease(t, 0.28, 0.87);
  c.save();
  c.fillStyle = 'rgba(23,10,27,' + 0.56 * dim + ')';
  c.fillRect(0, 0, w, h);
  const angle = -0.135 * Math.sin(Math.PI * rise);
  // On portrait screens, pan across the open spread until one page fills the viewport.
  const crop = mobile ? ease(t, 0.8, 1) : 0;
  const targetW = blend(Math.min(pageW, h * 0.98), pageW, settle) + pageW * crop;
  const targetH = blend(Math.min(pageH, targetW * 0.675), pageH, settle);
  const scaleOut = scale * (1 + hover + 0.36 * pull);
  const bookH = (slot?.h ?? 45) * scaleOut;
  const bw = blend(bookH * 1.46, targetW, rise);
  const bh = blend(bookH, targetH, rise);
  const left = bw * split,
    right = bw - left;
  const edge = slot ? slot.w * scaleOut * Math.cos(turn) * (1 - rise) : 0;
  const face = !slot ? 1 : Math.sin(turn);
  const opens = ease(t, 0.6, 0.865);
  const x =
    blend(sx, w / 2, rise) + blend((edge - right * face) / 2, left - bw / 2, opens) - (pageW * crop) / 2;
  const y = blend(sy, h / 2, rise) - Math.sin(rise * Math.PI) * Math.min(h * 0.08, scale * 40);
  c.translate(x, y);
  c.rotate(angle);
  if (slot && edge > 0.5) {
    c.save();
    c.translate(-edge, -bh / 2);
    c.scale(edge / slot.w, bh / slot.h);
    paintSpine(slot.id);
    c.restore();
  }
  if (face === 0) {
    c.restore();
    return;
  }
  c.scale(face, 1);
  if (cover === 1) pageBase(c, -left, left, bh, true, m.night);
  pageBase(c, 0, right, bh, false, m.night);
  if (cover < 1) leaf(c, cover, right, bh, left, true, m);
  for (const p of pageTurns(t, 3, 0.655, 0.039, 0.244)) {
    if (!p || p === 1) continue;
    c.save();
    c.globalAlpha = Math.min(1, p * 12, (1 - p) * 12);
    leaf(c, p, right, bh, left, false, m);
    c.restore();
  }
  if (settle > 0.1) {
    c.globalAlpha = ease(settle, 0.1, 0.83);
    const x = -left * 0.865,
      y = -bh / 2,
      r = Math.min(22 * m.ratio, bw * 0.036);
    shape(
      c,
      '#a02329',
      [x, y],
      [x + r, y],
      [x + r, y + 2 * r],
      [x + r / 2, y + 1.52 * r],
      [x, y + 2 * r],
    );
  }
  c.restore();
}
