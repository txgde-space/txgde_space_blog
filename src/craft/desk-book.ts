import type { Entry } from './catalog.ts';
import type { Opening } from './opening.ts';

type Ctx = CanvasRenderingContext2D;
type Point = [number, number];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
function smooth(n: number, from: number, to: number) {
  const t = Math.max(0, Math.min(1, (n - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

// The miniature uses the first few entries of the same page as the reader.
// Wrap by measured glyph width once, never rewrite a post title in the feed.
export function previewRows(c: Ctx, entries: Entry[], perPage: number) {
  c.save();
  c.font = '600 16px "Noto Sans CJK SC","Microsoft YaHei",sans-serif';
  const rows = entries.slice(0, Math.min(4, perPage)).map(({ title }) => {
    const width = (s: string) => c.measureText(s).width;
    if (width(title) <= 248) return [title];
    // Balance short second lines and prefer to keep a Latin word or filename together.
    const chars = Array.from(title.slice(0, 256));
    let split = 1,
      best = Infinity;
    for (let i = 1; i < chars.length; i++) {
      const first = width(chars.slice(0, i).join(''));
      if (first > 240) break;
      const rest = width(chars.slice(i).join(''));
      const word = /[a-z0-9_.]/i.test(chars[i - 1]) && /[a-z0-9_.]/i.test(chars[i]);
      const insidePhrase = /[一-龥]/.test(chars[i - 1]) && /[一-龥]/.test(chars[i]);
      const score =
        Math.abs(first - rest) + (word ? 125 : insidePhrase ? 62 : 0) + Math.max(0, rest - 265) * 2;
      if (score < best) {
        best = score;
        split = i;
      }
    }
    const rest = chars.slice(split);
    if (width(rest.join('')) > 265) {
      while (rest.length && width(rest.join('') + '…') > 240) rest.pop();
      rest.push('…');
    }
    return [chars.slice(0, split).join('').trimEnd(), rest.join('').trimStart()];
  });
  c.restore();
  return rows;
}

// Project the two leaves all the way from tabletop to the responsive listing.
// On narrow screens the right page moves to the centre, leaving the index offscreen.
export function deskPose(w: number, h: number, scale: number, x: number, y: number, m?: Opening) {
  const t = m?.progress ?? 0;
  const ratio = m?.ratio ?? 1;
  const mobile = w / ratio <= 740;
  const targetW = Math.min(w * 0.96, 1060 * ratio);
  const targetH = Math.min(h * 0.84 + 28 * ratio, 728 * ratio, h * 0.92);
  const rise = smooth(t, 0.27, 1);
  const flat = smooth(t, 0.22, 0.63);
  const width = mix(180 * scale, targetW * (mobile ? 2 : 1), rise);
  const height = mix(110 * scale, targetH, rise);
  const split = mix(0.5, mobile ? 0.5 : 0.36, flat);
  const left = width * split;
  const right = width - left;
  const cx = mix(x, w / 2, rise);
  const cy = mix(y, h / 2, rise);
  const hinge = cx + left - width / 2 - (mobile ? (right / 2) * smooth(t, 0.32, 0.7) : 0);
  const dx = hinge + (mobile ? right / 2 : width / 2 - left) - w / 2;
  const transform =
    'translate(' +
    dx / ratio +
    'px,' +
    (cy - h / 2) / ratio +
    'px) scale(' +
    (mobile ? right : width) / targetW +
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
    transform,
    dim: 0.56 * smooth(t, 0.25, 0.84),
    ink: smooth(t, 0.57, 0.81),
  };
}
export type DeskPose = ReturnType<typeof deskPose>;

export function drawDeskBook(c: Ctx, pose: DeskPose, night: boolean, mx: number, rows: string[][]) {
  const { hinge, cy, height, flat, left, right } = pose;
  const tilt = 1 - flat;
  const brass = night ? '#c88e50' : '#c38238';
  const ink = night ? '#f0debf' : '#592c1c';
  const accent = night ? '#ffcf84' : '#952f1a';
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
  for (const side of [-1, 1]) {
    c.globalAlpha = opacity;
    const span = side === 1 ? right : left;
    const edge = (u: number, v: number): Point => {
      const depth = v / (1 + 0.32 * tilt * (1 - v));
      const width = span * (1 + ((3 * mx - 25 * (1 - depth)) * tilt) / 90);
      const y = mix(-55 + 110 * v, -26 + 67 * depth - u * (9 - depth), tilt);
      return [side * width * u, y - Math.min(u * 4, (1 - u) * 2, 1) * 4 * tilt];
    };
    const patch = (u: number, v: number, w: number, h: number, color: string) =>
      fill(color, edge(u, v), edge(u + w, v), edge(u + w, v + h), edge(u, v + h));
    const offset = (u: number, v: number, d: number): Point => {
      const [x, y] = edge(u, v);
      return [x + (side * u * span * d) / 180, y + d * (v ? 1 : -0.32)];
    };
    for (const [d, color] of [
      [14, '#230f1c77'],
      [11, '#351723'],
      [9, night ? '#633138' : '#982c21'],
      [6, '#6d3925'],
      [4, brass],
      [2, night ? '#72473a' : '#ffcf77'],
    ] as const) {
      const depth = d * mix(0.22, 1, tilt);
      fill(color, offset(0, 0, depth), offset(1, 0, depth), offset(1, 1, depth), offset(0, 1, depth));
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
    if (side < 0) {
      // A small illuminated frontispiece opposite the newest titles.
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
      continue;
    }
    // Project each baseline onto the page so the text follows the camera.
    const text = (s: string, u: number, v: number, length: number, size: number, color: string) => {
      const [x, y] = edge(u, v),
        [x2, y2] = edge(u + length, v),
        [x3, y3] = edge(u, v + 0.05);
      c.save();
      c.transform((x2 - x) / 226, (y2 - y) / 226, (x3 - x) / 16, (y3 - y) / 16, x, y);
      c.font = '600 ' + size + 'px "Noto Sans CJK SC","Microsoft YaHei",sans-serif';
      c.textBaseline = 'middle';
      c.fillStyle = color;
      c.fillText(s, 0, 0, 226);
      c.restore();
    };
    text('最新文章', 0.31, 0.11, 0.69, 30, accent);
    patch(0.12, 0.2, 0.77, 0.013, brass);
    if (!rows.length) text('暂无文章', 0.18, 0.36, 0.72, 18, ink);
    rows.forEach((lines, i) => {
      const row = 0.29 + i * 0.175;
      const y = row + (lines.length === 1 ? 0.032 : 0);
      text('0' + (i + 1), 0.1, y, 0.77, 17, accent);
      lines.forEach((line, j) => text(line, 0.21, y + j * 0.067, 0.69, 16, ink));
      patch(0.11, row + 0.119, 0.78, 0.007, night ? '#966947' : '#c78d56');
    });
  }
  c.restore();
}
