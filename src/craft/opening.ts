import type { State } from './scene.ts';

export type Opening = {
  source: 'desk' | 'drawer' | 'map';
  progress: number;
  ratio: number;
  row: number;
  title: string;
};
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
const drawerX = (row: number) => (row === 1 ? 94 : 13);

// Move the camera through the original scene, retaining the current pan and zoom at takeoff.
export function cameraFor(state: State, m: Opening, scale: number, w: number, h: number) {
  const desk = m.source === 'desk';
  const map = m.source === 'map';
  const t = ease(m.progress, 0, map ? 1 : desk ? 0.55 : 0.35);
  const targetZoom = map
    ? Math.max(1.12, Math.min(2.25, w / (scale * 175)))
    : desk
      ? Math.max(1.05, Math.min(2.3, w / (scale * 265)))
      : 1.53;
  const x = map
    ? Math.min(548, 722 - w / (2 * scale * targetZoom))
    : desk
      ? 316
      : Math.max(drawerX(m.row) + 44, w / (2 * scale * targetZoom) - 80);
  const y = map
    ? Math.max(119, h / (2 * scale * targetZoom) - 50)
    : Math.min(desk ? 271 : 227, 404 - h / (2 * scale * targetZoom));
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
  const curl = cover ? 0 : Math.sin(angle) * 0.64;
  const side = blend(width, leftWidth, ease(progress, 0.4, 0.64));
  const s: Surface = (u, v) => {
    const a = angle - curl * (1 - u) * 0.85;
    const z = Math.sin(a) * u;
    const k = 1 / (1 - z * 0.126);
    return [side * u * Math.cos(a) * k, ((v - 0.5) * height - z * height * 0.025) * k];
  };
  const face = progress < 0.5;
  if (cover && face) {
    const colors = [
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
    const tint =
      'rgb(' +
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
      patch(c, s, 0.14, 0.2 + i * 0.096, i === 6 ? 0.34 : 0.62 + (i % 3) * 0.05, 0.017, '#a861282e');
  }
}
function pageBase(c: Ctx, x: number, w: number, h: number, left: boolean) {
  const y = -h / 2;
  c.fillStyle = '#502725';
  c.fillRect(x - 3, y - 3, w + 6, h + 12);
  c.fillStyle = '#984025';
  c.fillRect(x - 2, y - 2, w + 4, h + 8);
  c.fillStyle = '#d69c50';
  c.fillRect(x, y, w, h + 4);
  c.fillStyle = '#ffe9b8';
  c.fillRect(x, y, w, h);
  const shadow = c.createLinearGradient(left ? x + w : x, 0, left ? x : x + w, 0);
  shadow.addColorStop(0, '#86442087');
  shadow.addColorStop(0.12, '#d9944110');
  shadow.addColorStop(0.93, '#d9944100');
  shadow.addColorStop(1, '#d1974355');
  c.fillStyle = shadow;
  c.fillRect(x, y, w, h);
}
function drawer(c: Ctx, m: Opening, project: Project, scale: number, front: (x: number) => void) {
  const x = drawerX(m.row),
    t = m.progress;
  const pull = ease(t, 0.125, 0.345) * (1 - ease(t, 0.57, 0.79));
  const flare = 6 * pull;
  const dx = -8 * pull,
    dy = 29 * pull;
  const [bx, by] = project(1.19, x, 241);
  if (pull > 0) {
    c.save();
    c.translate(bx, by);
    c.scale(scale, scale);
    c.fillStyle = '#1b101b';
    c.fillRect(0, 0, 75, 20);
    shape(c, '#482425', [0, 0], [75, 0], [dx + 75 + flare, dy], [dx - flare, dy]);
    for (const side of [0, 1]) {
      const a = side * 71,
        b = dx - flare + side * (71 + 2 * flare);
      shape(c, '#b86b37', [a, 0], [a + 4, 0], [b + 4, dy], [b, dy]);
      shape(c, '#f9bd65', [a, 0], [a + 2, 0], [b + 2, dy], [b, dy]);
    }
    c.translate(dx - flare, dy);
    c.scale(1 + (2 * flare) / 75, 1 + pull * 0.12);
    front(x);
    c.restore();
  }
  return [bx + (37.5 + dx * 0.5) * scale, by + dy * 0.49 * scale, pull] as const;
}
export function drawOpening(
  c: Ctx,
  m: Opening,
  scale: number,
  project: Project,
  front: (x: number) => void,
  deskBook: (f: number) => void,
) {
  const t = m.progress,
    desk = m.source === 'desk',
    w = c.canvas.width,
    h = c.canvas.height;
  const pageW = Math.min(w * 0.96, 1060 * m.ratio) - 18 * m.ratio;
  const pageH = Math.min(h * 0.8, 640 * m.ratio);
  const mobile = w / m.ratio <= 740;
  const settle = ease(t, desk ? 0.59 : 0.73, 1);
  const split = blend(0.5, mobile ? 0.5 : 0.36, settle);
  const cover = ease(t, 0.61, 0.9);
  const rise = ease(t, desk ? 0.32 : 0.279, desk ? 0.88 : 0.655);
  const [sx, sy, pull] = desk ? [...project(1.88, 316, 270), 1] : drawer(c, m, project, scale, front);
  if (!desk && pull === 0 && t < 0.27) return;
  const dim = ease(t, desk ? 0.31 : 0.28, 0.87);
  c.save();
  c.fillStyle = 'rgba(23,10,27,' + 0.56 * dim + ')';
  c.fillRect(0, 0, w, h);
  const angle = desk ? 0 : -0.135 * Math.sin(Math.PI * rise);
  // On portrait screens, pan across the open spread until one page fills the viewport.
  const crop = mobile ? ease(t, 0.8, 1) : 0;
  const targetW = blend(Math.min(pageW, h * 0.98), pageW, settle) + pageW * crop;
  const targetH = blend(Math.min(pageH, targetW * 0.675), pageH, settle);
  const bw = blend((desk ? 180 : 86) * scale, targetW, rise);
  const bh = blend((desk ? 110 : 21 * pull) * scale, targetH, rise);
  const left = bw * split,
    right = bw - left;
  const opens = desk ? 1 : ease(t, 0.6, 0.865);
  const x = blend(sx, w / 2, rise) + blend(-right / 2, left - bw / 2, opens) - (pageW * crop) / 2;
  const y =
    blend(sy, h / 2, rise) - (desk ? 0 : Math.sin(rise * Math.PI) * Math.min(h * 0.118, scale * 57));
  c.translate(x, y);
  c.rotate(angle);
  if (!desk && rise < 0.25) {
    c.beginPath();
    c.rect(-w, -h, 2 * w, h + Math.max(0.1, 14 * pull * scale + rise * h));
    c.clip();
  }
  const flatten = ease(t, 0.32, 0.745);
  if (desk && flatten < 1) {
    c.save();
    c.scale(bw / 180, bh / 110);
    deskBook(flatten);
    c.restore();
  }
  if (!desk || flatten > 0.66) {
    c.save();
    if (desk) c.globalAlpha = ease(flatten, 0.66, 1);
    if (desk || cover === 1) pageBase(c, -left, left, bh, true);
    pageBase(c, 0, right, bh, false);
    if (!desk && cover < 1) leaf(c, cover, right, bh, left, true, m);
    c.restore();
  }
  const start = desk ? 0.415 : 0.655;
  for (let i = 0; i < 3; i++) {
    const a = start + i * (desk ? 0.083 : 0.039);
    const p = ease(t, a, a + (desk ? 0.385 : 0.244));
    if (!p || p === 1) continue;
    c.save();
    if (desk && flatten < 1) c.scale(1, blend(0.6, 1, flatten));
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
