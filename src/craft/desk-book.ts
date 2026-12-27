import { inscription } from './runes.ts';
import { bookSize, compactBook, pageTurns, paperAngle, type Opening } from './opening.ts';

type Ctx = CanvasRenderingContext2D;
type Point = [number, number];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
function smooth(n: number, from: number, to: number) {
  const t = Math.max(0, Math.min(1, (n - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

// Project the two leaves all the way from tabletop to the responsive listing.
// On narrow screens the right page moves to the centre, leaving the index offscreen.
export function deskPose(w: number, h: number, scale: number, x: number, y: number, m?: Opening) {
  const t = m?.progress ?? 0;
  const ratio = m?.ratio ?? 1;
  const paper = m?.deskPaper;
  const mobile = paper?.compact ?? compactBook(w / ratio, h / ratio);
  const size = bookSize(w, h, ratio);
  // Match the inner leaves, excluding the cover, padding and paper border.
  const targetW = paper?.width ? paper.width * ratio : Math.max(1, size.targetW - 28 * ratio);
  const targetH = paper?.height ? paper.height * ratio : Math.max(1, size.targetH - 28 * ratio);
  // Interpolate the edges and spine together. Changing the split while
  // multiplying by a growing width made the left page contract mid-turn.
  const rise = mobile ? smooth(t, 0.08, 1) : t * t * (6 - 8 * t + 3 * t * t);
  const flat = smooth(t, 0.22, 0.63);
  const indexWidth = mobile ? 0 : targetW * 0.36;
  const left = mix(90 * scale, mobile ? targetW : indexWidth, rise);
  const right = mix(90 * scale, targetW - indexWidth, rise);
  const height = mix(110 * scale, targetH, rise);
  const hinge = mix(x, w / 2 - targetW / 2 + indexWidth, rise);
  const cy = mix(y, h / 2, rise);
  const visibleWidth = mobile ? right : left + right;
  const dx = hinge + right - visibleWidth / 2 - w / 2;
  const transform =
    'translate(' +
    dx / ratio +
    'px,' +
    (cy - h / 2) / ratio +
    'px) scale(' +
    visibleWidth / targetW +
    ',' +
    height / targetH +
    ')';
  return {
    hinge,
    cy,
    left,
    right,
    height,
    flat,
    // Interpolate the cover overhang separately from the tilting pages.
    rim: mix(scale / 2, ratio, rise),
    transform,
    dim: 0.56 * smooth(t, 0.25, 0.84),
    turns: pageTurns(t, 5, 0.24, 0.065, 0.36),
    ink: smooth(t, 0.75, 0.94),
  };
}
export type DeskPose = ReturnType<typeof deskPose>;

export function drawDeskBook(c: Ctx, pose: DeskPose, night: boolean, mx: number) {
  const { hinge, cy, height, flat, left, right } = pose;
  const tilt = 1 - flat;
  const brass = night ? '#c88e50' : '#c38238';
  function fill(color: string, ...pts: Point[]) {
    c.fillStyle = color;
    c.beginPath();
    for (const [x, y] of pts) c.lineTo(x, y);
    c.closePath();
    c.fill();
  }
  c.save();
  c.translate(hinge, cy);
  c.scale(1, height / 110);
  const opacity = c.globalAlpha;
  function frontispiece(
    patch: Parameters<typeof inscription>[0],
    edge: (u: number, v: number) => Point,
  ) {
    // A small illuminated frontispiece opposite the inscription.
    patch(0.16, 0.14, 0.66, 0.48, brass);
    patch(0.18, 0.17, 0.62, 0.42, night ? '#49537a' : '#73b8c4');
    patch(0.57, 0.23, 0.12, 0.13, night ? '#d7e6ff' : '#fff29e');
    patch(0.18, 0.45, 0.62, 0.14, night ? '#366358' : '#83a84d');
    for (let i = 0; i < 4; i++)
      patch(
        0.21 + i * 0.14,
        0.38 - (i % 3) * 0.046,
        0.11,
        0.15 + (i % 3) * 0.046,
        night ? '#203d43' : '#406d4b',
      );
    patch(0.41, 0.33, 0.15, 0.17, '#d19a57');
    patch(0.39, 0.29, 0.2, 0.067, '#c45127');
    patch(0.43, 0.25, 0.12, 0.05, '#993420');
    patch(0.45, 0.41, 0.04, 0.09, night ? '#ffdd71' : '#643522');
    for (let i = 0; i < 3; i++) patch(0.2, 0.69 + i * 0.074, i === 2 ? 0.38 : 0.57, 0.021, brass);
    fill('#a3242e', edge(0.83, 0), edge(0.93, 0), edge(0.93, 0.26), edge(0.88, 0.2), edge(0.83, 0.26));
  }
  function project(side: number, span: number, u: number, v: number): Point {
    const depth = v / (1 + 0.32 * tilt * (1 - v));
    const width = span * (1 + ((3 * mx - 25 * (1 - depth)) * tilt) / 90);
    const y = mix(-55 + 110 * v, -26 + 67 * depth - u * (9 - depth), tilt);
    return [side * width * u, y - Math.min(u * 4, (1 - u) * 2, 1) * 4 * tilt];
  }
  for (const side of [-1, 1]) {
    c.globalAlpha = opacity;
    const span = side === 1 ? right : left;
    const edge = (u: number, v: number) => project(side, span, u, v);
    const patch = (u: number, v: number, w: number, h: number, color: string) =>
      fill(color, edge(u, v), edge(u + w, v), edge(u + w, v + h), edge(u, v + h));
    const offset = (u: number, v: number, d: number): Point => {
      const [x, y] = edge(u, v);
      const depth = d * mix(0.22, 1, tilt);
      return [x + side * u * pose.rim * d, y + depth * (v ? 1 : -0.32)];
    };
    for (const [d, color] of [
      [14, '#230f1c77'],
      [11, '#351723'],
      [9, night ? '#633138' : '#982c21'],
      [6, '#6d3925'],
      [4, brass],
      [2, night ? '#72473a' : '#ffcf77'],
    ] as const) {
      fill(color, offset(0, 0, d), offset(1, 0, d), offset(1, 1, d), offset(0, 1, d));
    }
    const paper = night
      ? ['#211821', '#493137', '#412e30', '#35272a']
      : ['#bc783e', '#f5c576', '#ffdd98', '#ffe9b8'];
    const stops = [0, 0.04, 0.1, 0.25, 1];
    for (let i = 0; i < paper.length; i++) {
      const u = stops[i],
        end = stops[i + 1];
      patch(u, 0, end - u + 0.003, 1, paper[i]);
    }
    patch(0.025, 0.02, 0.012, 0.96, brass);
    patch(0.97, 0, 0.03, 1, night ? '#251b22' : '#e7b165');
    c.globalAlpha = opacity * (1 - smooth(pose.ink, 0, 0.64));
    if (side > 0) {
      // The inscription stays at rest until the leaves land on top of it.
      inscription(patch, night);
      continue;
    }
    // The illustrated page is on the left. Lift it first, from left to right.
    if (pose.turns[0] === 0) {
      frontispiece(patch, edge);
      continue;
    }
  }
  // Both base pages must be drawn before anything crosses the spine.
  if (pose.turns[0] > 0) {
    // Draw the outer leaves first, then those rising nearer the viewer.
    // Keep one settled leaf over the inscription until the directory takes over.
    const sheets = pose.turns
      .map((turn, index) => ({ turn, index }))
      .filter(({ turn, index }) => turn > 0 && (turn < 1 || index === 0))
      .sort((a, b) => Math.abs(b.turn - 0.5) - Math.abs(a.turn - 0.5));
    for (const { turn, index } of sheets) {
      c.globalAlpha = opacity;
      const angle = Math.PI * turn;
      const lift = Math.sin(angle);
      const span = mix(left, right, smooth(turn, 0.34, 0.66));
      const page = (u: number, v: number): Point => {
        const [x, y] = project(-1, span, u, v);
        const a = paperAngle(angle, u, v);
        const z = Math.sin(a) * u;
        // Flatten the perspective at contact so the leaf never passes the cover.
        const depth = 1 / (1 - z * z * 0.12);
        return [x * Math.cos(a) * depth, (y - z * (5 + 5 * v)) * depth];
      };
      // The shadow falls along the moving outside edge, including its twist.
      const reach = -span * Math.cos(angle);
      const shade = c.createLinearGradient(0, 0, reach || 1, 0);
      shade.addColorStop(0, '#170914aa');
      shade.addColorStop(1, '#17091418');
      c.globalAlpha = opacity * lift * 0.44;
      c.fillStyle = shade;
      c.beginPath();
      for (const [u, v] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]) {
        const [x, y] = page(u, v);
        c.lineTo(x * 0.98, y * (1 - 0.14 * lift) + 3 * lift);
      }
      c.fill();
      c.globalAlpha = opacity;
      const band = (u: number, v: number, w: number, h: number, color: string) =>
        fill(color, page(u, v), page(u + w, v), page(u + w, v + h), page(u, v + h));
      for (let j = 0; j < 32; j++) {
        const u = j / 32;
        const shade = lift * (0.5 + 0.5 * Math.cos(4.8 * u + angle));
        const tint = night
          ? 'rgb(' + Math.round(53 + shade * 46) + ',' + Math.round(39 + shade * 28) + ',42)'
          : 'rgb(255,' + Math.round(233 - shade * 56) + ',' + Math.round(184 - shade * 82) + ')';
        band(u, 0, 1 / 32 + 0.9 / span, 1, tint);
      }
      band(0.984, 0, 0.016, 1, brass);
      if (index === 0 && turn < 0.51) {
        c.globalAlpha = opacity * (1 - smooth(turn, 0.4, 0.51));
        frontispiece(band, page);
      } else {
        c.globalAlpha = opacity * 0.46 * smooth(Math.abs(turn - 0.5), 0.02, 0.19) * (1 - pose.ink);
        for (let j = 0; j < 6; j++) band(0.18, 0.21 + j * 0.104, j === 5 ? 0.32 : 0.65, 0.016, brass);
      }
    }
  }
  c.restore();
}
