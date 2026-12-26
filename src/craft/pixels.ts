export type Ctx = CanvasRenderingContext2D;
export type XY = [number, number];
export function rng(seed: number) {
  let n = seed;
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export const rect = (c: Ctx, x: number, y: number, w: number, h: number, color: string) => {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
};
export function poly(c: Ctx, color: string, ...pts: XY[]) {
  c.fillStyle = color;
  c.beginPath();
  for (const [x, y] of pts) c.lineTo(x, y);
  c.closePath();
  c.fill();
}
export function light(c: Ctx, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + '00');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
export function pixelLine(
  c: Ctx,
  x: number,
  y: number,
  X: number,
  Y: number,
  size: number,
  color: string,
) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y)) / size));
  for (let i = 0; i <= n; i++)
    rect(c, Math.round(x + ((X - x) * i) / n), Math.round(y + ((Y - y) * i) / n), size, size, color);
}

export const wood = ['#301a23', '#522727', '#713729', '#8e482f', '#ac603b', '#c77d44', '#e29857'];
export const gold = ['#46272a', '#84402b', '#bb6b32', '#efaa47', '#ffda76', '#fff5b9'];
export const dark = '#291722';
// Brass bell and polished walnut cabinet. Elliptical rings use stepped scanlines.
export function oval(c: Ctx, x: number, y: number, rx: number, ry: number, color: string) {
  for (let j = -ry; j <= ry; j++) {
    const v = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.25)) ** 2));
    rect(c, x - v, y + j, 2 * v + 1, 1, color);
  }
}
export function board(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  tone: number,
  seed: number,
  vertical = false,
) {
  const rand = rng(908 + seed);
  rect(c, x, y, w, h, wood[0]);
  rect(c, x + 1, y + 1, w - 2, h - 2, wood[tone]);
  rect(c, x + 1, y + 1, w - 2, 1, wood[tone + 1]);
  rect(c, x + 1, y + 1, 1, h - 2, wood[tone + 1]);
  rect(c, x + 1, y + h - 2, w - 2, 1, wood[tone - 1]);
  for (let i = 0; i < (w * h) / 52; i++) {
    const px = 2 + Math.floor(rand() * (w - 4)),
      py = 2 + Math.floor(rand() * (h - 4));
    rect(
      c,
      x + px,
      y + py,
      Math.min(w - 1 - px, vertical ? 1 + Math.floor(rand() * 2) : 4 + Math.floor(rand() * 15)),
      Math.min(h - 1 - py, vertical ? 6 + Math.floor(rand() * 14) : 1 + Math.floor(rand() * 2)),
      rand() < 0.55 ? '#1e0d2426' : '#ffc77123',
    );
  }
}
export function rivet(c: Ctx, x: number, y: number) {
  rect(c, x - 1, y - 1, 5, 5, '#422020');
  rect(c, x, y, 3, 3, '#aa6233');
  rect(c, x, y, 2, 1, '#ffc474');
}
