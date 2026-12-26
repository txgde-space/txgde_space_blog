import { light, rect, rng, type Ctx } from '../pixels.ts';

export type WindowScene = {
  title: string;
  sky: (c: Ctx, night: boolean) => void;
  distant: (c: Ctx, night: boolean) => void;
  near: (c: Ctx, night: boolean) => void;
  animate: (c: Ctx, t: number, night: boolean) => void;
};
export function tree(c: Ctx, x: number, y: number, h: number, p: string[]) {
  const q = Math.max(1, Math.round(h / 14));
  rect(c, x - q, y - h / 2, q * 2, h / 2, p[0]);
  for (let j = 3; j >= 0; j--) {
    const w = Math.ceil((j + 2) * q * 0.8);
    const b = y - h + j * 2 * q;
    rect(c, x - w, b + q, w * 2, 3 * q, p[0]);
    rect(c, x - w + q, b, w * 2 - 2 * q, 3 * q, p[1]);
    rect(c, x - w + q, b, q, 2 * q, p[2]);
    rect(c, x, b, w - q, q, p[2]);
  }
}
export function sky(c: Ctx, night: boolean, colors?: string[]) {
  const rand = rng(39);
  const grad = c.createLinearGradient(0, 20, 0, 172);
  const stops =
    colors ??
    (night
      ? ['#121638', '#293878', '#675997', '#e18992']
      : ['#319ec7', '#75d5e7', '#ffdf9c', '#ffae66']);
  stops.forEach((s, i) => grad.addColorStop(i / 3, s));
  c.fillStyle = grad;
  c.fillRect(0, 0, 640, 360);
  if (night)
    for (let i = 0; i < 90; i++) {
      const x = Math.floor(165 + rand() * 320),
        y = Math.floor(rand() * 150);
      rect(c, x, y, 1, 1, '#fffbc9');
      if (i % 7 === 0) {
        rect(c, x - 1, y, 3, 1, '#fffbc9');
        rect(c, x, y - 1, 1, 3, '#fffbc9');
      }
    }
  const sun = night ? '#daedff' : '#fffbd4';
  light(c, 376, 94, 67, night ? '#aecbff66' : '#ffde66cf');
  for (const d of [22, 17, 13]) rect(c, 376 - d, 94 - d, d * 2, d * 2, sun + '29');
  rect(c, 365, 83, 22, 22, sun);
  if (night) {
    rect(c, 365, 83, 7, 6, '#accae0');
    rect(c, 373, 98, 6, 5, '#bdd2e3');
    rect(c, 380, 92, 4, 4, '#bacee7');
  }
  const cloud = night ? ['#454986', '#6662a6', '#9386bf'] : ['#f3bfa5', '#ffe5bb', '#fff9dd'];
  for (const [x, y, w] of [
    [166, 55, 113],
    [244, 73, 59],
    [408, 58, 95],
    [304, 112, 50],
    [388, 118, 74],
    [191, 96, 84],
    [283, 43, 41],
    [353, 40, 39],
  ]) {
    rect(c, x - 5, y + 1, w + 6, 3, cloud[0]);
    rect(c, x, y - 1, w, 3, cloud[1]);
    for (let j = 0; j < w - 12; j += 8) {
      const h = 3 + Math.round((rand() * Math.sin((j / (w - 12)) * Math.PI) * w) / 15) * 3;
      rect(c, x + j, y - h, 13, h, cloud[1]);
      rect(c, x + j, y - h, 13, 3, cloud[2]);
    }
  }
}
export function mountain(c: Ctx, night: boolean) {
  const rand = rng(65);
  for (let row = 0; row < 3; row++) {
    const p = (
      night
        ? [
            ['#544674', '#746197', '#bfa2bd'],
            ['#394273', '#57578e', '#9672a3'],
            ['#293759', '#384c7b', '#535490'],
          ]
        : [
            ['#9989a8', '#b297a1', '#ffebc5'],
            ['#697daa', '#889bb1', '#fff5d5'],
            ['#3e6992', '#5d8a9e', '#c5dbcb'],
          ]
    )[row];
    for (let x = 108; x < 530; x += 3) {
      let ridge = 175;
      for (const [xx, yy, slope] of [
        [193, 97, 0.94],
        [243, 118, 0.9],
        [281, 84, 1],
        [306, 106, 0.72],
        [347, 135, 0.7],
        [431, 108, 0.8],
        [479, 81, 0.75],
      ]) {
        ridge = Math.min(ridge, yy + row * 15 + Math.abs(xx + row * 13 - x) * slope);
      }
      const h = Math.round((ridge + rand() * 6) / 3) * 3;
      rect(c, x, h, 3, 232 - h, p[0]);
      rect(c, x, h, 3, Math.floor(rand() * 7) * 3, p[1]);
      if (ridge < 109 + row * 7) rect(c, x, h, 3, 3 + Math.round(rand() * 3) * 3, p[2]);
    }
  }
}

// The window can travel past its nominal edges when viewed obliquely.
export function water(c: Ctx, y: number, colors: string[]) {
  const random = rng(232);
  rect(c, 112, y, 416, 266 - y, colors[0]);
  for (let i = 0; i < 800; i++) {
    const x = 114 + Math.floor(random() * 400);
    const h = Math.floor(random() * (252 - y));
    const reflection = Math.abs(x - 371) < 4 + random() * (8 + h * 0.18);
    rect(
      c,
      x,
      y + h,
      2 + Math.floor(random() * 14),
      h < 25 ? 1 : 2,
      colors[reflection ? 3 : random() > 0.78 ? 2 : 1],
    );
  }
}
