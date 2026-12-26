import { daysUp, t } from './i18n';
// Square, 16-texel blocks. The sign fills two blocks and the lamp sits in a third.
export const tile = 48;
export const panelRow = { x: 482, y: 192 };
type Ctx = CanvasRenderingContext2D;
function block(c: Ctx, x: number, y: number, log = false) {
  const colors = log
    ? ['#311e20', '#472829', '#56332c', '#633e30', '#714a37', '#895432']
    : ['#452724', '#613727', '#77462f', '#885336', '#9b653f', '#a9734c'];
  let n = (x * 9151 + y * 317 + 37) >>> 0;
  const pick = (k: number) => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) >>> 8) % k;
  const fill = (i: number, j: number, len: number, height: number, color: number) => {
    c.fillStyle = colors[color];
    c.fillRect(x + 3 * i, y + 3 * j, len * 3, height * 3);
  };
  if (log) {
    fill(0, 0, 16, 16, 2);
    for (let i = 0; i < 16; i += 2) {
      fill(i, 0, 2, 16, 1 + pick(3));
      for (let j = 0; j < 3; j++) {
        const at = pick(14);
        fill(i + pick(2), at, 1, Math.min(16 - at, 2 + pick(6)), 1 + pick(5));
      }
    }
    fill(0, 0, 1, 16, 0);
    fill(15, 0, 1, 16, 0);
    fill(1, 0, 1, 16, 4);
    fill(0, 15, 16, 1, 1);
    return;
  }
  for (let j = 0; j < 16; j += 4) {
    const tone = 3 + pick(2);
    fill(0, j, 16, 3, tone);
    fill(0, j + 3, 16, 1, 1);
    fill(pick(4), j, 5 + pick(6), 1, 5);
    for (let k = 0; k < 4; k++) {
      const i = pick(15);
      fill(i, j + 1 + pick(2), Math.min(16 - i, 1 + pick(5)), 1, 2 + pick(3));
    }
    const seam = j % 8 === 0 ? 0 : 8;
    fill(seam, j, 1, 3, 1);
    fill(seam + 1, j, 1, 2, 2);
    fill(pick(11), j + 3, 4, 1, 2);
  }
}
export function timberWall(c: Ctx) {
  for (let y = panelRow.y - 8 * tile; y < 520; y += tile) {
    for (let x = panelRow.x - 17 * tile; x < 770; x += tile) block(c, x, y);
    for (const x of [-41, 155, 434, 626]) block(c, x, y, true);
  }
  // Timber lintel with an inset lower edge.
  c.save();
  c.translate(0, 32);
  c.rotate(-Math.PI / 2);
  for (let y = -336; y < 770; y += tile) block(c, 0, y, true);
  c.restore();
  c.fillStyle = '#25132355';
  c.fillRect(-320, 32, 1090, 9);
  c.fillStyle = '#21133228';
  c.fillRect(-320, -160, 1090, 680);
}

export function noticeSign(c: Ctx, days: number | undefined, night: boolean) {
  c.save();
  c.translate(panelRow.x + 3, panelRow.y + 4);
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  box(-1, 2, 92, 42, '#20101b80');
  box(0, 0, 90, 40, '#321a1c');
  box(2, 2, 86, 36, night ? '#a16a39' : '#c48d50');
  for (const y of [2, 20]) {
    box(2, y, 86, 2, night ? '#c89550' : '#ebbd71');
    box(2, y + 16, 86, 2, '#774023');
    for (let i = 0; i < 7; i++)
      box(5 + ((i * 37 + y) % 61), y + 4 + ((i * 5) % 11), 6 + (i % 3) * 6, 1, '#5f2e191c');
    for (const x of [5, 82]) {
      box(x, y + 7, 3, 3, '#603e2c');
      box(x, y + 7, 2, 1, '#f6cf8f');
    }
  }
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const line = (text: string, y: number, size: number) => {
    c.font = 'bold ' + size + 'px "Noto Sans CJK SC","Microsoft YaHei",sans-serif';
    c.fillStyle = '#ffe5a779';
    c.fillText(text, 45, y + 0.9, 68);
    c.fillStyle = '#351e18';
    c.fillText(text, 45, y, 68);
  };
  line(t('站点信息'), 11, 10);
  line(days === undefined ? t('查看详情') : daysUp(days), 29, 8.3);
  c.restore();
}
