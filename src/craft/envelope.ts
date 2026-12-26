type Point = [number, number];
type Ctx = CanvasRenderingContext2D;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
function ease(t: number, from: number, to: number) {
  const p = Math.max(0, Math.min(1, (t - from) / (to - from)));
  return p * p * (3 - 2 * p);
}

// The same folded paper is used for the tabletop, the flight and its reverse.
const corners: Point[] = [
  [511, 293],
  [561, 287],
  [587, 311],
  [530, 321],
];
export const envelopeBounds = { x: 511, y: 287, w: 76, h: 35 };
export function envelope(
  c: Ctx,
  night: boolean,
  progress = 0,
  project?: (x: number, y: number) => Point,
  ratio = 1,
) {
  const { width: w, height: h } = c.canvas;
  const lift = ease(progress, 0.06, 0.44);
  const flap = ease(progress, 0.32, 0.6);
  const extract = ease(progress, 0.53, 0.82);
  const expand = ease(progress, 0.76, 1);
  const width = Math.min(w * 0.74, h * 0.77, 510 * ratio);
  const height = width * 0.56;
  const centerY = h / 2 + height * (0.1 + 0.55 * extract) + expand * h * 0.8;
  const point = (u: number, v: number): Point => {
    const [a, b, d, e] = corners;
    const x = mix(mix(a[0], b[0], u), mix(e[0], d[0], u), v);
    const y = mix(mix(a[1], b[1], u), mix(e[1], d[1], u), v);
    if (!project) return [x, y];
    const [sx, sy] = project(x, y);
    return [mix(sx, w / 2 + (u - 0.5) * width, lift), mix(sy, centerY + (v - 0.5) * height, lift)];
  };
  const polygon = (color: string, ...uv: Point[]) => {
    c.beginPath();
    for (const [u, v] of uv) c.lineTo(...point(u, v));
    c.closePath();
    c.fillStyle = color;
    c.fill();
  };
  const outline = night ? '#271622' : '#673019';
  const face = night ? '#b18060' : '#ffdfa1';
  const edge = night ? '#79523e' : '#d9944c';
  const inside = night ? '#5a3b32' : '#b66831';
  const paper = night ? '#322629' : '#ffe5ae';
  c.save();
  if (project) {
    c.fillStyle = 'rgba(18,9,23,' + 0.6 * lift + ')';
    c.fillRect(0, 0, w, h);
  }
  polygon('#1b0c235e', [0, 0.1], [1, 0.1], [1, 1.12], [0, 1.12]);
  polygon(outline, [0, 0], [1, 0], [1, 1], [0, 1]);
  polygon(inside, [0.025, 0.04], [0.975, 0.04], [0.975, 0.96], [0.025, 0.96]);
  // The lid hinges around the upper edge. The foreshortened tip swings toward the viewer.
  const angle = flap * Math.PI;
  const tip = (0.59 * Math.cos(angle)) / (1 - 0.2 * Math.sin(angle));
  const lid = () => {
    polygon(outline, [0, 0], [1, 0], [0.54, tip], [0.46, tip]);
    polygon(
      tip > 0 ? (night ? '#d8ac79' : '#fff0bf') : edge,
      [0.025, 0],
      [0.975, 0],
      [0.54, tip * 0.94],
      [0.46, tip * 0.94],
    );
  };
  if (tip < 0) lid();
  if (tip < 0) {
    c.save();
    const sw = mix(width * 0.87, Math.min(w * 0.93, 820 * ratio), expand);
    const sh = mix(height * 0.89, Math.min(h * 0.82, 780 * ratio), expand);
    const x = (w - sw) / 2,
      y = mix(h / 2 - height * (0.37 + 0.72 * extract), (h - sh) / 2, expand);
    c.fillStyle = outline;
    c.fillRect(x - 2, y - 2, sw + 4, sh + 4);
    c.fillStyle = paper;
    c.fillRect(x, y, sw, sh);
    c.globalAlpha = 1 - expand;
    c.fillStyle = night ? '#e6c498' : '#966042';
    for (let j = 0; j < 6; j++)
      c.fillRect(
        x + sw * 0.1,
        y + sh * (0.16 + j * 0.12),
        sw * [0.3, 0.72, 0.68, 0.77, 0.56, 0.25][j],
        sh * 0.023,
      );
    c.restore();
  }
  polygon(face, [0.02, 0.06], [0.6, 0.72], [0.02, 0.96]);
  polygon(face, [0.98, 0.06], [0.4, 0.72], [0.98, 0.96]);
  polygon(edge, [0.02, 0.96], [0.47, 0.36], [0.53, 0.36], [0.98, 0.96]);
  polygon(face, [0.04, 0.96], [0.47, 0.42], [0.53, 0.42], [0.96, 0.96]);
  if (tip >= 0) lid();
  const seal = 1 - ease(progress, 0.28, 0.42);
  if (seal > 0) {
    const wax = (size: number, offset: number, color: string) => {
      const pts: Point[] = [];
      for (const [u, v] of [
        [-1, -0.5],
        [-0.55, -1],
        [0.55, -1],
        [1, -0.5],
        [1, 0.5],
        [0.55, 1],
        [-0.55, 1],
        [-1, 0.5],
      ])
        pts.push([0.5 + u * 0.11 * size * seal, 0.53 + (v * 0.19 * size + offset) * seal]);
      polygon(color, ...pts);
    };
    wax(1.1, 0.04, '#731e20');
    wax(1, 0, '#cc4027');
    wax(0.66, 0, '#a52b22');
    polygon(
      '#ffb25d',
      [0.5, 0.53 - 0.09 * seal],
      [0.5 + 0.05 * seal, 0.53],
      [0.5, 0.53 + 0.09 * seal],
      [0.5 - 0.05 * seal, 0.53],
    );
  }
  c.restore();
}
