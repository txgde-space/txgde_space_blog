// A brass reading glass resting on the desk. The hit area follows its parallax layer.
export const lensBounds = { x: 405, y: 286, w: 56, h: 39 };
export function drawMagnifier(c: CanvasRenderingContext2D, night: boolean) {
  const { x, y } = lensBounds;
  c.save();
  c.translate(x, y);
  function oval(cx: number, cy: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    for (let j = -h; j <= h; j++) {
      const r = Math.round(w * Math.sqrt(1 - (j * j) / (h * h)));
      c.fillRect(cx - r, cy + j, 2 * r + 1, 1);
    }
  }
  function handle(offset: number, size: number, color: string) {
    c.fillStyle = color;
    for (let i = 0; i < 21; i++) c.fillRect(29 + i, 15 + Math.floor(i * 0.61) + offset, size, size);
  }
  oval(19, 19, 19, 10, '#29142577');
  handle(6, 8, '#29142566');
  handle(0, 8, '#321921');
  handle(1, 6, '#924129');
  handle(1, 3, '#d28247');
  for (const i of [3, 17]) {
    c.fillStyle = '#4d2820';
    c.fillRect(31 + i, 16 + Math.floor(i * 0.61), 5, 8);
    c.fillStyle = '#f2b852';
    c.fillRect(32 + i, 16 + Math.floor(i * 0.61), 3, 6);
  }
  oval(18, 15, 18, 12, '#341725');
  oval(18, 14, 17, 11, '#a96128');
  oval(18, 12, 17, 10, '#ffce68');
  oval(18, 12, 14, 8, '#613520');
  oval(18, 13, 13, 7, night ? '#174165' : '#307489');
  oval(16, 11, 10, 5, night ? '#417d98' : '#67afbd');
  c.fillStyle = '#dafbff';
  for (let i = 0; i < 4; i++) c.fillRect(8 + 2 * i, 12 - i, 3, 2);
  c.fillRect(21, 15, 5, 1);
  c.restore();
}
