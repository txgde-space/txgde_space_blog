type Point = [number, number];
type Context = CanvasRenderingContext2D;
export type MapView = { x: number; y: number; zoom: number };
export const wholeMap = { x: 0.5, y: 0.5, zoom: 1 };
export function anchors(count: number, vertical: boolean): Point[] {
  if (count < 1) return [];
  if (count <= 2)
    return (
      vertical
        ? [
            [0.425, 0.33],
            [0.575, 0.67],
          ]
        : [
            [0.31, 0.61],
            [0.69, 0.39],
          ]
    ).slice(0, count) as Point[];
  if (count === 4 && !vertical)
    return [
      [0.31, 0.36],
      [0.69, 0.36],
      [0.31, 0.64],
      [0.69, 0.64],
    ];
  // Distribute larger sets across concentric rings, alternating their bearings.
  const points: Point[] = [];
  const rings = Math.ceil((Math.sqrt(1 + count) - 1) / 2);
  for (let ring = 1; ring <= rings; ring++) {
    const n = Math.round((count * ring * (ring + 1)) / (rings * (rings + 1))) - points.length;
    const radius = ((rings > 1 ? 0.31 : 0.216) * ring) / rings;
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * (i + (ring % 2 ? 0.5 : 0))) / n;
      points.push([0.5 + radius * Math.cos(a), 0.5 + radius * Math.sin(a)]);
    }
  }
  return points;
}
export function fitMap(points: Point[], vertical: boolean): MapView {
  // Reserve space above each village for its flag and below for text and map controls.
  let zoom = 1.65;
  for (const [x, y] of points) {
    zoom = Math.min(
      zoom,
      (vertical ? 0.28 : 0.286) / Math.abs(x - 0.5),
      (vertical ? 0.241 : 0.215) / Math.abs(y - 0.5),
    );
  }
  return { ...wholeMap, zoom: Math.max(1, zoom) };
}

// Keep the ground under the midpoint still as two fingers move apart or pan together.
export function changeView(view: MapView, factor: number, from: Point, to: Point): MapView {
  const zoom = Math.max(1, Math.min(6, view.zoom * factor));
  const bound = 0.5 / zoom;
  const axis = (center: number, i: number) =>
    Math.max(bound, Math.min(1 - bound, center + (from[i] - 0.5) / view.zoom - (to[i] - 0.5) / zoom));
  return { x: axis(view.x, 0), y: axis(view.y, 1), zoom };
}

// Each painted cell is a patch of ground viewed from directly above.
// The wall chart and the full viewport use the same seed and survey.
export function paintAtlas(c: Context, points: Point[], page: number) {
  const W = c.canvas.width,
    H = c.canvas.height,
    portrait = W < H;
  const nodes: Point[] = [[0.5, 0.5], ...points];
  const towns = nodes.map(([u, v]): Point => [Math.round(u * W), Math.round(v * H)]);
  function box(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function noise(x: number, y: number, salt = 0) {
    let a = Math.imul(x + page * 317 + salt, 1597334677) ^ Math.imul(y + salt * 13, 3812015801);
    a = Math.imul(a ^ (a >>> 16), 2246822519);
    return ((a ^ (a >>> 13)) >>> 0) / 4294967296;
  }
  function field(x: number, y: number, size: number, salt: number) {
    const a = Math.floor(x / size),
      b = Math.floor(y / size);
    const u = x / size - a,
      v = y / size - b;
    return (
      ((1 - u) * noise(a, b, salt) + u * noise(a + 1, b, salt)) * (1 - v) +
      ((1 - u) * noise(a, b + 1, salt) + u * noise(a + 1, b + 1, salt)) * v
    );
  }
  const steps = new Int16Array(W * H);
  const colors = {
    meadow: ['#769638', '#8caf42', '#a5c94f'],
    trees: ['#285725', '#376d2b', '#498336'],
    fir: ['#224e38', '#316345', '#427451'],
    sand: ['#c4ae72', '#e6d190', '#ffecb2'],
    stone: ['#767870', '#959991', '#b7baae'],
    snow: ['#b9c6d2', '#dde8ec', '#fffdf1'],
    clay: ['#a46b45', '#bb8759', '#d89d67'],
  };
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const u = x / W,
        v = y / H;
      const fine = field(x, y, 3, 7) - 0.5;
      const detail = field(x, y, 8, 5) - 0.5;
      const land = field(x, y, 27, 13) - 0.5;
      const near = Math.min(...towns.map(([i, j]) => Math.hypot(i - x, j - y)));
      const coast =
        1 - Math.hypot((u - 0.5) * 1.92, (v - 0.5) * 1.86) + 0.77 * land + 0.28 * detail + 0.115 * fine;
      const channel = portrait
        ? (v - 0.673) * H - 8 * Math.sin(11 * u) - 12 * detail
        : (u - 0.356) * W - 13 * Math.sin(8 * v) - 16 * detail;
      const branch = portrait
        ? (u - 0.76) * W - 10 * Math.sin(10 * v)
        : (v - 0.56) * H - 13 * Math.cos(10 * u);
      const river = Math.min(
        Math.abs(channel) - 4.8,
        (portrait ? v < 0.64 : u > 0.57) ? Math.abs(branch + detail * 9) - 2.6 : 99,
      );
      const altitude = Math.max((19 - near) * 0.95, Math.min(coast * 61, river + fine * 2.7));
      if (altitude < 0) {
        const depth = altitude + detail * 3 + fine;
        const shade =
          depth < -6.2 ? '#294c9a' : depth < -2.5 ? '#355eb6' : depth < -1 ? '#4279cf' : '#589bd5';
        box(x, y, 1, 1, shade);
        continue;
      }
      const grove = field(x, y, 17, 4) * 0.69 + field(x, y, 5, 12) * 0.23 + noise(x, y, 99) * 0.08;
      const ridge =
        Math.max(
          1 - Math.hypot((u - 0.21) * 7, (v - 0.23) * 4.5),
          1 - Math.hypot((u - 0.79) * 6, (v - 0.79) * 4.9),
        ) +
        0.65 * detail +
        0.3 * fine;
      const desert = field(x, y, 25, 20) > 0.7 && u > 0.5;
      let height = Math.round(land * 5 + detail * 1.9 + fine * 0.48 + altitude * 0.18);
      let biome = colors.meadow;
      if (altitude < 1.75 + detail * 2) {
        biome = colors.sand;
        height = 1;
      } else if (near > 15 && ridge > 0.31) {
        biome = ridge > 0.63 ? colors.snow : colors.stone;
        height += Math.round(ridge * 13);
      } else if (near > 15 && desert) {
        biome = grove < 0.39 ? colors.clay : colors.sand;
      } else if (near > 13 + fine * 3 && grove > 0.49) {
        biome = land > 0.08 ? colors.fir : colors.trees;
        height += 4 + Math.round(field(x, y, 2, 11) * 3);
      }
      steps[x + y * W] = height;
      const north = y ? steps[x + (y - 1) * W] : height;
      box(x, y, 1, 1, biome[1 + Math.sign(height - north)]);
    }
  // Block-built roads join the central landmark, with plank bridges across water.
  const [cx, cy] = towns[0];
  for (const [j, [tx, ty]] of towns.slice(1).entries()) {
    const dx = tx - cx,
      dy = ty - cy,
      len = Math.hypot(dx, dy);
    const route: Point[] = [];
    for (let k = 0; k <= Math.ceil(len * 2); k++) {
      const f = k / Math.ceil(len * 2);
      const bend = Math.sin(f * Math.PI * 2) * (j % 2 ? -4 : 4);
      const x = Math.round(cx + dx * f - (dy / len) * bend),
        y = Math.round(cy + dy * f + (dx / len) * bend);
      if (!route.length || route.at(-1)![0] !== x || route.at(-1)![1] !== y) route.push([x, y]);
    }
    for (const [x, y] of route) box(x - 1, y - 1, 3, 3, steps[x + y * W] ? '#ad8046' : '#774821');
    for (const [k, [x, y]] of route.entries()) {
      box(x, y, 1, 1, steps[x + y * W] ? '#ffe89a' : k % 2 ? '#ffd585' : '#c68b4b');
      if (k % 6 === 0) {
        box(x - 1, y - 1, 3, 3, '#ffefb2');
        box(x, y, 1, 1, '#b53824');
      }
    }
    // Crops, paths and roofs are footprints, not elevations.
    function house(x: number, y: number, blue: boolean) {
      box(x - 1, y, 8, 6, '#694327');
      box(x, y, 6, 5, blue ? '#49636d' : '#bb5432');
      box(x, y + 3, 6, 2, blue ? '#2f414b' : '#91371f');
      box(x - 1, y + 2, 8, 1, blue ? '#93a1a0' : '#f38e54');
      box(x + 4, y, 1, 2, '#513d31');
    }
    const x = tx,
      y = ty;
    box(x - 12, y - 2, 25, 3, '#d8ac63');
    box(x - 1, y - 10, 3, 14, '#d8ac63');
    house(x - 12, y - 8, !!(j % 2));
    house(x + 5, y - 10, !!(j % 2));
    house(x + 4, y - 1, false);
    box(x - 13, y, 9, 5, '#935d2a');
    for (let r = 0; r < 3; r++) box(x - 12, y + 1 + r, 7, 1, ['#efc241', '#609abd', '#fdce46'][r]);
    box(x - 2, y - 2, 5, 5, '#5d4b36');
    box(x - 1, y - 1, 3, 3, '#fff7b5');
    box(x, y, 1, 1, '#c32926');
  }
  // The site marker remains recognizable at the scale of the wall chart.
  box(cx - 7, cy - 5, 15, 12, '#7c4a2e');
  box(cx - 6, cy - 4, 13, 10, '#efcf8c');
  box(cx - 8, cy - 6, 17, 6, '#933d28');
  box(cx - 6, cy - 8, 13, 5, '#cd532b');
  box(cx - 4, cy - 9, 9, 3, '#f38a3c');
  box(cx - 2, cy + 1, 5, 6, '#582f1d');
  box(cx - 5, cy + 1, 2, 3, '#fff8c9');
  box(cx + 4, cy + 1, 2, 3, '#fff8c9');
}
