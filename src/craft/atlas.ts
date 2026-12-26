type Point = [number, number];
type Context = CanvasRenderingContext2D;
export function anchors(count: number, vertical: boolean): Point[] {
  if (!count) return [];
  if (vertical)
    return (
      [
        [0.34, 0.258],
        [0.66, 0.793],
      ] as Point[]
    ).slice(0, count);
  if (count === 1) return [[0.22, 0.64]];
  if (count === 2)
    return [
      [0.211, 0.675],
      [0.789, 0.366],
    ];
  if (count === 3)
    return [
      [0.211, 0.318],
      [0.789, 0.51],
      [0.211, 0.729],
    ];
  return [
    [0.211, 0.318],
    [0.789, 0.318],
    [0.211, 0.729],
    [0.789, 0.729],
  ];
}

// A seeded relief map with hand-drawn pixel landmarks. The same coordinates drive
// the interactive flags, coastlines, roads and settlements on every screen.
export function paintAtlas(c: Context, points: Point[], page: number) {
  const W = c.canvas.width,
    H = c.canvas.height;
  const nodes: Point[] = [[0.5, 0.5], ...points];
  const towns = nodes.map(([u, v]) => [Math.round(u * W), Math.round(v * H)] as Point);
  let seed = 34525 + page * 1757;
  const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const int = (n: number) => Math.floor(rnd() * n);
  const pick = (a: string[]) => a[int(a.length)];
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const hills = new Float32Array(W * H);
  for (const [step, amplitude] of [
    [22, 0.37],
    [10, 0.17],
    [5, 0.1],
    [2, 0.045],
  ]) {
    const cols = Math.ceil(W / step) + 2;
    const lattice = Array.from({ length: cols * (Math.ceil(H / step) + 2) }, () => rnd() - 0.5);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const i = Math.floor(y / step) * cols + Math.floor(x / step),
          u = (x % step) / step,
          v = (y % step) / step;
        hills[y * W + x] +=
          amplitude *
          ((lattice[i] * (1 - u) + lattice[i + 1] * u) * (1 - v) +
            (lattice[i + cols] * (1 - u) + lattice[i + cols + 1] * u) * v);
      }
  }
  const dark = '#513f33';
  const features =
    W > H
      ? [
          [0.02, 0.05, 0.53, 0.55],
          [0.98, 0.99, 0.4, 0.52],
          [0.465, 0.015, 0.2, 0.19],
          [0.05, 0.93, 0.22, 0.21],
        ]
      : [
          [0, 0.98, 0.53, 0.27],
          [0.98, 0, 0.49, 0.26],
        ];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const u = x / W,
        v = y / H;
      let z = -1;
      for (const [a, b] of nodes)
        z = Math.max(
          z,
          1 - Math.hypot((u - a) / (W > H ? 0.232 : 0.47), (v - b) / (W > H ? 0.32 : 0.221)),
        );
      for (const [a, b, rx, ry] of features)
        z = Math.max(z, 0.72 - Math.hypot((u - a) / rx, (v - b) / ry));
      const n = hills[y * W + x];
      z += n * 1.85 + 0.04 * Math.cos(u * 88 + v * 23);
      hills[y * W + x] = z;
      const green = n > 0.05 ? '#8eaa56' : n < -0.05 ? '#bdc874' : '#aabf66';
      const color =
        z < -0.31
          ? '#3a8289'
          : z < -0.14
            ? '#4c9997'
            : z < -0.07
              ? '#71b6a3'
              : z < -0.035
                ? '#b1d7af'
                : z < 0
                  ? '#447979'
                  : z < 0.034
                    ? '#a37949'
                    : z < 0.135
                      ? '#edd28a'
                      : z < 0.18
                        ? '#89934b'
                        : green;
      box(x, y, 1, 1, color);
      if (rnd() > 0.78) box(x, y, 1, 1, rnd() > 0.52 ? '#ffef981e' : '#44352212');
    }
  for (let i = 0; i < (W * H) / 100; i++) {
    const x = int(W),
      y = int(H);
    if (hills[x + y * W] < -0.105) {
      box(x, y, int(6) + 1, 1, pick(['#93cbc065', '#daf2c96b', '#276e8361']));
      if (i % 6 === 0) box(x + 2, y + 2, 3, 1, '#b1dfce81');
    } else if (hills[x + y * W] > 0.2) {
      box(x, y, 2, 1, '#798d3f');
      box(x + 1, y - 1, 1, 1, '#dae68d');
    }
  }
  function pine(x: number, y: number, blossom: boolean) {
    const a = blossom
      ? ['#704043', '#ae5158', '#ec8582', '#ffd4ad']
      : ['#274c3a', '#386446', '#528146', '#97b953'];
    box(x - 4, y - 1, 10, 2, '#42532970');
    box(x - 1, y - 6, 3, 6, '#68432e');
    for (let i = 0; i < 3; i++) {
      const w = blossom ? 5 - i : 4 - i,
        b = y - 5 - i * 3;
      box(x - w, b, 2 * w + 1, 3, a[0]);
      box(x - w, b - 1, 2 * w, 3, a[1]);
      box(x - w + 1, b - 2, 2 * w - 2, 3, a[2]);
      box(x - w + 1, b - 2, w, 1, a[3]);
    }
    box(x - 1, y - 14, 2, 2, a[3]);
  }
  function peak(x: number, y: number, r: number) {
    for (let k = 0; k < r; k++) {
      const w = Math.ceil(k * 0.84),
        s = k < r * 0.4;
      box(x - w - 1, y - r + k, 2 * w + 3, 1, dark);
      box(x - w, y - r + k, w + 1, 1, s ? '#fff6cc' : '#b29165');
      box(x + 1, y - r + k, w, 1, s ? '#d2d6ba' : '#796353');
      if (!s && w > 2) box(x - w + 2, y - r + k, 2, 1, '#d5b079');
    }
    box(x - Math.ceil(r * 0.84), y, Math.ceil(r * 0.84) * 2, 1, dark);
  }
  const spots: Point[] = [];
  for (let i = 0; i < Math.floor((W * H) / 180); i++) {
    const x = int(W),
      y = int(H);
    if (
      hills[y * W + x] < 0.19 ||
      towns.some(([a, b]) => Math.abs(x - a) < 56 && y > b - 53 && y < b + 41)
    )
      continue;
    spots.push([x, y]);
  }
  spots.sort((a, b) => a[1] - b[1]);
  for (const [x, y] of spots) {
    if (rnd() > 0.81) peak(x, y, 10 + int(15));
    else pine(x, y, x < W * 0.43 && rnd() > 0.45);
  }
  function ship(x: number, y: number) {
    for (let j = 0; j < 4; j++) box(x - 9 + j, y + j, 18 - 2 * j, 1, j === 0 ? '#d68547' : '#6d412d');
    box(x, y - 15, 1, 15, '#69432c');
    box(x + 1, y - 15, 6, 2, '#b23928');
    for (let j = 0; j < 10; j++) {
      box(x + 1, y - 11 + j, Math.ceil((j + 1) * 0.73), 1, '#ffedc2');
      box(x - Math.ceil((j + 1) * 0.67), y - 11 + j, Math.ceil((j + 1) * 0.67), 1, '#e7bd72');
    }
    box(x - 9, y + 5, 15, 1, '#d9efc1');
  }
  const ships: Point[] = [];
  for (let i = 0; i < 120 && ships.length < (W > H ? 3 : 1); i++) {
    const x = 20 + int(W - 40),
      y = 33 + int(H - 59);
    if (
      hills[y * W + x] < -0.36 &&
      ships.every(([u, v]) => Math.hypot(u - x, v - y) > 85) &&
      towns.every(([u, v]) => Math.hypot(u - x, v - y) > 67)
    ) {
      ships.push([x, y]);
      ship(x, y);
    }
  }
  for (let i = 1; i < towns.length; i++) {
    const [x, y] = towns[0],
      [u, v] = towns[i],
      steps = Math.ceil(Math.hypot(x - u, y - v) / 6);
    for (let j = 0; j < steps; j++) {
      const t = j / steps,
        a = x + (u - x) * t + Math.sin(t * Math.PI * 2) * (W > H ? 5 : 9),
        b = y + (v - y) * t + Math.sin(t * Math.PI * 2) * (i % 2 ? 7 : -7);
      box(a - 1, b - 1, 4, 4, '#ffe8a489');
      box(a, b, 2, 2, '#a53522');
    }
  }
  function lodge(x: number, y: number) {
    box(x - 18, y - 1, 38, 3, '#5f5839aa');
    box(x - 13, y - 15, 26, 16, dark);
    box(x - 11, y - 14, 22, 13, '#f5c989');
    box(x - 3, y - 8, 6, 9, '#603629');
    box(x - 2, y - 7, 3, 7, '#a75a32');
    for (const u of [-10, 6]) {
      box(x + u, y - 9, 5, 6, dark);
      box(x + u + 1, y - 8, 3, 4, '#fff283');
    }
    box(x + 7, y - 23, 5, 9, dark);
    box(x + 8, y - 22, 3, 6, '#e9a66a');
    for (let i = 0; i < 6; i++) {
      box(x - 17 + i * 2, y - 14 - i * 2, 34 - i * 4, 3, '#69352a');
      box(x - 16 + i * 2, y - 15 - i * 2, 32 - i * 4, 2, i % 2 ? '#b74427' : '#e36836');
    }
    box(x - 3, y - 32, 1, 7, dark);
    box(x - 2, y - 32, 7, 4, '#fff0b6');
    box(x - 2, y - 32, 6, 3, '#b52d23');
  }
  function foundry(x: number, y: number) {
    box(x - 18, y - 1, 38, 3, '#5f5839aa');
    for (const dx of [5, 12]) {
      box(x + dx - 1, y - 27, 6, 21, dark);
      for (let j = 0; j < 5; j++) box(x + dx, y - 26 + 4 * j, 4, 4, j % 2 ? '#f1d49c' : '#ba5635');
      box(x + dx - 2, y - 28, 8, 2, '#544341');
    }
    box(x - 17, y - 13, 35, 14, dark);
    box(x - 16, y - 12, 33, 11, '#9c6648');
    for (let i = 0; i < 3; i++) {
      const dx = x - 17 + i * 11;
      for (let j = 0; j < 5; j++) {
        box(dx + 2 * j, y - 14 - j, 3, j + 3, '#3e4340');
        box(dx + 2 * j, y - 15 - j, 3, 1, '#dcb976');
      }
      box(dx + 3, y - 9, 6, 6, dark);
      box(dx + 4, y - 8, 4, 4, '#ffc866');
    }
  }
  // A central walled plaza behind the site emblem, with four gilded corner towers.
  const [cx, cy] = towns[0],
    r = W > H ? 21 : 19;
  for (const [offset, color] of [
    [3, '#53442d'],
    [2, '#ffeeb2'],
    [0, '#bb8043'],
    [-2, '#e0b66e'],
  ] as const) {
    const d = r + offset;
    box(cx - d, cy - d, 2 * d, 2 * d, color);
  }
  for (const dx of [-r, r]) {
    for (const dy of [-r, r]) {
      const x = cx + dx,
        y = cy + dy;
      box(x - 5, y - 5, 11, 12, dark);
      box(x - 4, y - 4, 9, 9, '#f8d186');
      box(x - 3, y - 3, 7, 7, '#953425');
      box(x - 2, y - 2, 5, 5, '#dd5531');
      box(x - 1, y - 1, 2, 2, '#ffef95');
    }
    box(cx + dx - 3, cy - 4, 7, 8, dark);
    box(cx + dx - 2, cy - 3, 5, 6, '#ffe6aa');
  }
  for (const [i, [x, y]] of towns.slice(1).entries()) {
    if (i % 2 === 0) {
      pine(x - 21, y - 2, true);
      pine(x + 20, y - 5, true);
      lodge(x, y);
    } else {
      pine(x - 21, y - 3, false);
      foundry(x, y);
    }
  }
  // Eight-point compass in the upper right, with a ruby north needle.
  const a = W - 31,
    b = 33;
  for (let j = 0; j < 80; j++) {
    const t = j * 0.079;
    box(a + Math.cos(t) * 13, b + Math.sin(t) * 13, 1, 1, '#553a27');
  }
  for (let j = 0; j < 17; j++) {
    const h = 1 + Math.floor(j / 5);
    box(a - h, b - 17 + j, h, 1, '#973023');
    box(a, b - 17 + j, h, 1, '#ed7338');
    box(a - h, b + 17 - j, h, 1, '#765338');
    box(a, b + 17 - j, h, 1, '#fff0a5');
    box(a - 17 + j, b - 1, 1, 3, '#543628');
    box(a + 17 - j, b - 1, 1, 3, '#543628');
  }
  box(a - 2, b - 2, 5, 5, '#442d25');
  box(a - 1, b - 1, 3, 3, '#ffcf58');
  for (let i = 0; i < 4; i++) {
    box(a - 3, b - 26, 1, 6, dark);
    box(a + 2, b - 26, 1, 6, dark);
    box(a - 2 + i, b - 25 + i, 1, 1, dark);
  }
  for (let j = 0; j < 5; j++) {
    const px = Math.floor((W * (j + 1)) / 6);
    box(px, 0, 1, H, '#56351c17');
    box(px + 1, 0, 1, H, '#fff1ac29');
  }
  for (let i = 0; i < 8; i++) {
    const tone = i === 0 ? '#442f24' : i === 1 ? '#f8d48d' : i === 5 ? '#8a633f' : '#e3b670';
    box(i, i, W - 2 * i, 1, tone);
    box(i, H - i - 1, W - 2 * i, 1, tone);
    box(i, i, 1, H - 2 * i, tone);
    box(W - i - 1, i, 1, H - 2 * i, tone);
  }
}
