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
