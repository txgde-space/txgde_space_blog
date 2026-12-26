import { light, rect, rng, pixelLine, poly, type XY } from './pixels.ts';
import { scenery, type SceneryId } from './scenery/index.ts';
import { envelope, envelopeBounds } from './envelope.ts';
import { drawFrame, drawRack, rackHeight, rackLeft, rackTop, type Frame } from './rack.ts';
import { deskPose, drawDeskBook, type DeskPose } from './desk-book.ts';
import { timberWall, noticeSign, panelRow, tile } from './timber.ts';
import { clockSize, drawClock } from './clock.ts';
import { drawPoppy } from './windowsill.ts';
import { localMinute, uptime } from './time.ts';
import { canopy, crystal, wallLight } from './decor.ts';
import { drawMagnifier, lensBounds } from './magnifier.ts';
import { anchors, paintAtlas } from './atlas.ts';
// The room is authored in pixels at a reference camera. A layer at distance z
// has inverse depth k = focalLength / z. Off-axis perspective keeps verticals straight.
import type { Tool } from './config';
import { cameraFor, drawOpening, wallMap, chartSurface, liftChart, type Opening } from './opening.ts';
export type Target = Tool | 'cat' | 'pot' | 'window';
export type Binding = { row: number; order: number; label: string };
export type Hit = { id: Target | number; x: number; y: number; w: number; h: number };
type Ctx = CanvasRenderingContext2D;
type Factory = (width: number, height: number) => HTMLCanvasElement;
export type State = {
  started?: number;
  mx: number;
  my: number;
  pan: number;
  night: boolean;
  playing: boolean;
  t: number;
  pet: number;
  hover: number;
  pull: number;
  zoom: number;
  cx: number;
  cy: number;
};
export const initial = (): State => ({
  mx: 0,
  my: 0,
  pan: 0,
  night: false,
  playing: false,
  t: 0,
  pet: 0,
  hover: -1,
  pull: 0,
  zoom: 1,
  cx: 320,
  cy: 180,
});
const wood = ['#301a23', '#522727', '#713729', '#8e482f', '#ac603b', '#c77d44', '#e29857'];
const gold = ['#46272a', '#84402b', '#bb6b32', '#efaa47', '#ffda76', '#fff5b9'];
const dark = '#291722';
const palette = [
  ['#102741', '#124a68', '#1e7b96', '#49b8c0'],
  ['#3a182a', '#742132', '#b53b3d', '#e36c4e'],
  ['#19312b', '#245440', '#418356', '#80b965'],
  ['#301e48', '#4d2d6c', '#865196', '#c38abc'],
  ['#4d291f', '#934028', '#d8742b', '#f4ad52'],
  ['#1a2043', '#293866', '#465695', '#728ece'],
];
function board(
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
function rivet(c: Ctx, x: number, y: number) {
  rect(c, x - 1, y - 1, 5, 5, '#422020');
  rect(c, x, y, 3, 3, '#aa6233');
  rect(c, x, y, 2, 1, '#ffc474');
}
function framedMap(c: Ctx) {
  const { x, y, w, h } = wallMap;
  rect(c, x - 7, y - 3, w + 16, h + 16, '#1b101e88');
  board(c, x - 5, y - 4, w + 10, h + 10, 3, 25);
  rect(c, x, y, w, h, '#733c2a');
  rect(c, x + 2, y + 2, w - 4, h - 4, '#edbd72');
  rect(c, x + 6, y + 6, w - 12, h - 12, '#af8050');
  for (const b of [y - 5, y + h - 3]) {
    board(c, x - 10, b, w + 20, 9, 4, b);
    for (const l of [x - 7, x + w]) rivet(c, l, b + 3);
  }
}
function shelfBase(c: Ctx) {
  rect(c, 5, 48, 178, 229, '#140d1b77');
  rect(c, 8, 44, 167, 221, '#200f1c');
  for (let j = 0; j < 3; j++) {
    const y = 56 + j * 61;
    for (let i = 0; i < 9; i++) board(c, 22 + i * 16, y, 16, 53, 2, i + j, true);
    const g = c.createLinearGradient(0, y, 0, y + 54);
    g.addColorStop(0, '#12091cee');
    g.addColorStop(0.95, '#1a0a1d80');
    c.fillStyle = g;
    c.fillRect(19, y, 147, 54);
  }
  for (const x of [8, 161]) {
    board(c, x, 50, 14, 211, 3, x, true);
    board(c, x + 3, 54, 8, 198, 4, x + 7, true);
  }
  for (let j = 0; j < 4; j++) {
    const y = 46 + j * 61;
    board(c, 7, y, 169, 10, 4, j);
    rect(c, 7, y + 10, 169, 2, '#1a0e1977');
    for (const x of [13, 166]) rivet(c, x, y + 3);
  }
  board(c, 3, 41, 177, 8, 4, 18);
  board(c, 6, 239, 171, 25, 3, 15);
  for (const x of [13, 94]) drawerFront(c, x, x, 241);
}
function drawerFront(c: Ctx, seed: number, x: number, y: number) {
  board(c, x, y, 75, 20, 4, seed);
  rect(c, x + 28, y + 5, 19, 8, wood[1]);
  rect(c, x + 30, y + 6, 15, 4, gold[2]);
  rect(c, x + 31, y + 6, 13, 1, gold[4]);
}
function spine(c: Ctx, w: number, h: number, index: number, p: string[]) {
  const rand = rng(index + 421);
  rect(c, 0, 0, w, h, p[0]);
  rect(c, 1, 1, w - 2, h - 1, p[1]);
  rect(c, 2, 1, w - 5, h - 3, p[2]);
  rect(c, 2, 2, 1, h - 5, p[3]);
  for (let i = 0; i < 20; i++)
    rect(
      c,
      1 + Math.floor(rand() * (w - 3)),
      1 + Math.floor(rand() * (h - 4)),
      1,
      2,
      rand() > 0.5 ? '#ffffff1c' : '#2e131832',
    );
  rect(c, 2, 5, w - 5, h - 10, '#10071961');
  for (const y of [2, h - 4]) {
    rect(c, 1, y, w - 3, 2, gold[2]);
    rect(c, 2, y, w - 5, 1, gold[4]);
  }
}
// Draw lettering at the device resolution, after scaling the pixel art.
const labelFont = '"Noto Sans CJK SC","Microsoft YaHei","PingFang SC",sans-serif';
function gild(c: Ctx, w: number, h: number, label: string) {
  c.save();
  c.translate((w - 1) / 2, h / 2);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const latin = /^[ -~]+$/.test(label);
  const chars = Array.from(label);
  const horizontal = /^\d{4}$/.test(label) && w >= 23;
  const size = Math.max(
    1,
    Math.min(w - 4, latin ? 8 : 7.6, latin ? 10 : (h - 11) / chars.length - 0.45),
  );
  c.font = 'bold ' + size + 'px ' + labelFont;
  if (latin && !horizontal) c.rotate(Math.PI / 2);
  const print = (text: string, y: number) => {
    c.fillStyle = '#1b0c17';
    c.fillText(text, 0, y + 0.7, horizontal ? w - 6 : h - 11);
    c.fillStyle = '#fff2bc';
    c.fillText(text, 0, y, horizontal ? w - 6 : h - 11);
  };
  if (latin) print(label, 0);
  else chars.forEach((char, i) => print(char, (i - (chars.length - 1) / 2) * (size + 0.45)));
  c.restore();
}
function nameplate(c: Ctx, title: string, row: number) {
  const y = 112 + 61 * row;
  rect(c, 61, y - 6, 61, 12, '#311922');
  rect(c, 62, y - 5, 59, 10, '#cc8a45');
  rect(c, 63, y - 4, 57, 8, '#5a2a20');
  for (const x of [65, 116]) rect(c, x, y - 1, 2, 2, '#ffcc6c');
  c.save();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#ffde8f';
  c.font = 'bold 6.6px ' + labelFont;
  c.fillText(title, 91.5, y, 46);
  c.restore();
}
function lantern(c: Ctx, x: number, y: number, lit: boolean) {
  for (let i = -6; i < y - 16; i += 8) {
    rect(c, x - 3, i, 6, 8, dark);
    rect(c, x - 1, i + 1, 2, 5, '#866045');
    rect(c, x - 1, i + 3, 2, 7, '#362128');
  }
  rect(c, x - 6, y - 26, 12, 9, '#261525');
  rect(c, x - 3, y - 24, 6, 5, '#956032');
  rect(c, x - 10, y - 18, 20, 36, dark);
  rect(c, x - 13, y - 15, 26, 31, '#361824');
  rect(c, x - 11, y - 13, 22, 26, '#a94319');
  if (lit) {
    rect(c, x - 9, y - 11, 18, 22, '#ff9b22');
    rect(c, x - 7, y - 10, 14, 19, '#ffdf63');
    rect(c, x - 5, y - 5, 10, 13, '#ffffc1');
    rect(c, x - 2, y - 9, 5, 8, '#fff79c');
  } else {
    rect(c, x - 9, y - 11, 18, 22, '#49343a');
    rect(c, x - 8, y - 10, 16, 19, '#7f6b61');
    rect(c, x - 7, y - 9, 3, 16, '#c1a78a');
    rect(c, x - 4, y + 4, 8, 6, '#533132');
    rect(c, x - 1, y, 2, 4, '#3e2425');
  }
  for (const u of [-12, 9]) rect(c, x + u, y - 11, 3, 23, '#682a18');
  for (const v of [-17, 12]) {
    rect(c, x - 14, y + v, 28, 5, dark);
    rect(c, x - 13, y + v + 1, 26, 2, '#935121');
  }
  if (!lit) return;
  light(c, x, y, 44, '#ff991e7a');
  light(c, x, y, 21, '#ffb934aa');
  rect(c, x - 4, y - 5, 8, 12, '#ffef91');
  rect(c, x - 2, y - 9, 4, 14, '#fff9c7');
}
function cat(c: Ctx, x: number, y: number, t: number, pet: number) {
  const black = '#1b1726',
    light = '#433648',
    mid = '#2e2539';
  rect(c, x - 25, y - 3, 53, 5, '#27122677');
  for (let i = 0; i < 15; i++) {
    const px = x + 9 + Math.round(i * 1.6),
      py = y - 7 + Math.round(Math.sin(i * 0.26 + t * 2) * i * 0.4) - Math.max(0, i - 10) * 2;
    rect(c, px, py, 6, 6, black);
  }
  rect(c, x - 10, y - 28, 30, 26, black);
  rect(c, x - 6, y - 30, 22, 26, mid);
  rect(c, x - 6, y - 20, 9, 17, '#ead6b2');
  rect(c, x - 10, y - 8, 24, 6, black);
  for (const u of [-11, 1]) {
    rect(c, x + u, y - 5, 8, 5, black);
    rect(c, x + u, y - 3, 7, 3, '#ecd7b0');
  }
  const k = y - 30 - Math.round(1.2 * Math.sin(t * 1.5) + pet * 4);
  rect(c, x - 20, k - 15, 31, 24, black);
  rect(c, x - 18, k - 14, 27, 8, mid);
  rect(c, x - 20, k - 15, 31, 2, light);
  for (const dx of [-20, 3]) {
    rect(c, x + dx, k - 22, 8, 10, black);
    rect(c, x + dx + 2, k - 20, 4, 6, '#be7161');
    rect(c, x + dx, k - 23, 8, 2, light);
  }
  for (const dx of [-15, -1]) {
    const blink = t % 4.7 < 0.16 || pet > 0.2;
    rect(c, x + dx, k - 5, 6, blink ? 1 : 5, '#ffe481');
    if (!blink) rect(c, x + dx + 3, k - 5, 2, 4, black);
  }
  rect(c, x - 7, k + 2, 5, 2, '#f88883');
  rect(c, x - 6, k + 4, 2, 2, '#ebbf93');
  for (const dx of [-24, 8]) {
    rect(c, x + dx, k + 2, 8, 1, '#937869');
    rect(c, x + dx, k + 5, 8, 1, '#937869');
  }
  if (pet > 0) {
    const a = x - 6,
      b = k - 30 - Math.round((1 - pet) * 20);
    rect(c, a - 5, b, 10, 4, '#ff5061');
    rect(c, a - 4, b - 2, 3, 2, '#ff7580');
    rect(c, a + 1, b - 2, 3, 2, '#ff7580');
    rect(c, a - 3, b + 4, 6, 2, '#e43b59');
    rect(c, a - 1, b + 6, 2, 2, '#e43b59');
  }
}
function stillLife(c: Ctx, t: number, lit: boolean) {
  // Inkwell with a diagonally stepped feather.
  rect(c, 410, 281, 32, 4, '#3d191d88');
  rect(c, 411, 267, 21, 15, dark);
  rect(c, 415, 263, 13, 5, dark);
  rect(c, 413, 269, 16, 10, '#212848');
  rect(c, 414, 270, 4, 6, '#4d6680');
  rect(c, 413, 263, 17, 3, gold[2]);
  rect(c, 415, 263, 12, 1, gold[4]);
  for (let j = 0; j < 18; j++) {
    const x = 423 + 2 * j,
      y = 262 - 3 * j;
    if (j > 2) {
      const size = Math.round(Math.sin(((j - 2) / 16) * Math.PI) * 7);
      rect(c, x - size, y, size, 5, '#ffe3ab');
      rect(c, x + 1, y, size - (j % 4 === 0 ? 3 : 0), 5, '#cf9765');
    }
    rect(c, x, y, 2, 4, '#7c482c');
  }
  for (const [x, y, h] of [
    [205, 283, 32],
    [187, 289, 21],
    [207, 299, 15],
  ]) {
    rect(c, x - 10, y - 3, 20, 5, '#48201c');
    rect(c, x - 7, y - h, 14, h, '#b95c31');
    rect(c, x - 4, y - h, 9, h - 2, '#ffb753');
    rect(c, x - 6, y - h, 13, 5, '#ffe394');
    rect(c, x + 2, y - h, 3, 10, '#ffdf8c');
    const f = Math.round(1.7 * Math.sin(t * 4 + x));
    rect(c, x - 1, y - h - 4, 2, 5, wood[0]);
    if (!lit) continue;
    rect(c, x - 3, y - h - 11, 6, 9, '#ff8d1a');
    rect(c, x + f - 1, y - h - 14, 3, 8, '#ffbe25');
    rect(c, x - 2, y - h - 8, 4, 6, '#fffcbd');
    light(c, x, y - h - 5, 27, '#ffaf2b9e');
  }
}
// Brass bell and polished walnut cabinet. Elliptical rings use stepped scanlines.
function oval(c: Ctx, x: number, y: number, rx: number, ry: number, color: string) {
  for (let j = -ry; j <= ry; j++) {
    const v = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.25)) ** 2));
    rect(c, x - v, y + j, 2 * v + 1, 1, color);
  }
}
function phonograph(c: Ctx, t: number, playing: boolean) {
  oval(c, 128, 304, 57, 8, '#2913266e');
  for (const x of [89, 151]) rect(c, x, 301, 10, 6, dark);
  rect(c, 83, 279, 85, 24, dark);
  rect(c, 86, 280, 79, 20, wood[3]);
  rect(c, 89, 284, 73, 13, wood[1]);
  for (let j = 0; j < 14; j++) rect(c, 91 + 5 * j, 285, 2, 11, wood[4]);
  for (const x of [86, 156]) {
    rect(c, x, 281, 7, 19, gold[2]);
    rect(c, x + 1, 282, 2, 16, gold[4]);
  }
  rect(c, 83, 299, 85, 2, wood[5]);
  rect(c, 113, 284, 24, 13, dark);
  rect(c, 115, 285, 20, 9, gold[2]);
  rect(c, 116, 286, 18, 6, gold[4]);
  for (let i = 0; i < 3; i++) rect(c, 119 + i * 5, 288, 2, 3, wood[2]);
  poly(c, dark, [80, 278], [102, 258], [166, 258], [170, 278]);
  poly(c, wood[4], [84, 277], [103, 260], [165, 260], [167, 277]);
  rect(c, 80, 277, 90, 6, dark);
  rect(c, 81, 278, 88, 2, gold[3]);
  oval(c, 129, 269, 28, 7, dark);
  oval(c, 129, 268, 27, 7, '#172037');
  oval(c, 129, 268, 21, 6, '#39405c');
  oval(c, 129, 268, 20, 5, '#1d243b');
  const a = playing ? t * 3 : 0.7;
  for (const angle of [a, a + Math.PI]) {
    const dx = Math.cos(angle),
      dy = Math.sin(angle);
    pixelLine(c, 129 + dx * 10, 268 + dy * 3, 129 + dx * 24, 268 + dy * 6, 1, '#7885a7');
  }
  oval(c, 129, 268, 8, 3, '#56b7b6');
  rect(c, 128, 265, 3, 4, gold[5]);
  for (const [size, color] of [
    [6, dark],
    [4, gold[2]],
    [2, gold[4]],
  ] as const) {
    pixelLine(c, 102, 265, 102, 248, size, color);
    pixelLine(c, 102, 248, 91, 241, size, color);
  }
  poly(c, wood[1], [65, 218], [92, 221], [109, 250], [102, 257], [54, 248]);
  poly(c, gold[3], [65, 219], [91, 222], [106, 249], [100, 254], [54, 246]);
  poly(c, gold[4], [78, 222], [91, 223], [105, 248], [98, 242]);
  poly(c, gold[2], [74, 239], [104, 251], [101, 254], [54, 246]);
  const bell: XY[] = [
    [51, 226],
    [60, 218],
    [75, 216],
    [87, 222],
    [93, 234],
    [89, 248],
    [79, 256],
    [64, 256],
    [52, 247],
    [48, 237],
  ];
  const colors = [dark, gold[3], gold[5], gold[2], wood[3], wood[1]];
  [1, 0.93, 0.84, 0.76, 0.63, 0.46].forEach((f, i) =>
    poly(
      c,
      colors[i],
      ...bell.map(([x, y]): XY => [Math.round(74 + (x - 74) * f), Math.round(237 + (y - 237) * f)]),
    ),
  );
  for (const [x, y] of bell)
    pixelLine(c, 75, 238, x + (74 - x) * 0.24, y + (237 - y) * 0.24, 1, '#ec962c9a');
  oval(c, 76, 238, 7, 6, wood[1]);
  oval(c, 77, 239, 5, 4, dark);
  rect(c, 156, 260, 7, 8, dark);
  rect(c, 157, 260, 5, 5, gold[4]);
  const tip = playing ? 144 : 154;
  pixelLine(c, 158, 263, tip, 271, 3, wood[0]);
  pixelLine(c, 158, 262, tip, 270, 2, gold[4]);
  rect(c, tip - 2, 269, 5, 3, gold[5]);
  if (playing) {
    light(c, 124, 289, 22, '#ffde6488');
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.45 + i / 3) % 1;
      const x = Math.round(49 + Math.sin(p * 9 + i) * 12 - 19 * p),
        y = Math.round(228 - p * 55);
      const color = ['#ffe687', '#90f5ef', '#ffa7be'][i];
      c.globalAlpha = Math.min(1, (1 - p) * 4);
      rect(c, x, y, 5, 3, color);
      rect(c, x + 4, y - 8, 2, 10, color);
      rect(c, x + 6, y - 7, 3, 2, color);
    }
    c.globalAlpha = 1;
  }
}
function compass(c: Ctx, t: number) {
  oval(c, 489, 298, 25, 11, '#31172875');
  oval(c, 491, 278, 6, 4, dark);
  oval(c, 491, 278, 4, 2, gold[3]);
  oval(c, 487, 294, 22, 13, dark);
  oval(c, 487, 292, 21, 12, gold[2]);
  oval(c, 487, 290, 21, 12, gold[4]);
  oval(c, 487, 290, 18, 10, '#38282f');
  oval(c, 487, 290, 16, 9, '#184358');
  for (let i = 0; i < 8; i++)
    rect(
      c,
      486 + Math.round(14 * Math.cos((i * Math.PI) / 4)),
      289 + Math.round(7 * Math.sin((i * Math.PI) / 4)),
      2,
      2,
      '#d4ede2',
    );
  const x = Math.round(9 + Math.sin(t) * 2);
  poly(c, '#fff8dc', [487 - x, 298], [484, 288], [490, 292]);
  poly(c, '#ff6143', [487 + x, 282], [484, 288], [490, 292]);
  rect(c, 486, 289, 3, 3, gold[4]);
}
function desktop(c: Ctx) {
  const rand = rng(340);
  for (let i = 0; i < 12; i++) {
    const near = i / 12,
      far = (i + 1) / 12;
    const top = 238 + near * near * 100 + near * 75;
    const bottom = 238 + far * far * 100 + far * 75;
    const w = 157 + near * 280,
      v = 157 + far * 280;
    for (const [off, col] of [
      [0, '#431f23'],
      [1.4, '#e28c43'],
      [2.4, i % 3 === 0 ? '#a8542a' : '#b96735'],
    ] as const)
      poly(c, col, [320 - w, top + off], [320 + w, top + off], [320 + v, bottom], [320 - v, bottom]);
    for (let z = 0; z < 52; z++) {
      const k = rand(),
        xx = 320 + (k * 2 - 1) * (w - 10),
        yy = top + 2.5 + rand() * (bottom - top - 3.7);
      rect(
        c,
        xx,
        yy,
        2 + Math.floor(rand() * 13),
        1 + Math.floor(rand() * 1.5),
        rand() > 0.5 ? '#56232042' : '#ffba6247',
      );
    }
  }
}
export class Library {
  make: Factory;
  view: SceneryId = 'valley';
  switchable = false;
  hits: Hit[] = [];
  count: number;
  private clockMinute = -1;
  private cache = new Map<string, HTMLCanvasElement>();
  bindings: Binding[];
  rows: number[][];
  spines: NonNullable<Opening['spine']>[];
  enabled?: Tool[];
  friendCount: number;
  verticalMap = false;
  projects: Frame[] = [];
  rackPosition = 0;
  projectArrows: { x: number; y: number; w: number; h: number }[] = [];
  projectSlots: { x: number; y: number; w: number; h: number }[] = [];
  desk?: DeskPose;
  terrain() {
    const vertical = this.verticalMap;
    const key = vertical ? 'portrait' : 'landscape';
    const cached = this.cache.get(key);
    if (cached) return cached;
    const surface = vertical ? this.make(176, 280) : this.make(327, 192);
    paintAtlas(surface.getContext('2d')!, anchors(this.friendCount, vertical), 0);
    this.cache.set(key, surface);
    return surface;
  }
  constructor(make: Factory, bindings: Binding[], enabled?: Tool[], friendCount = 2) {
    this.friendCount = friendCount;
    this.enabled = enabled;
    this.bindings = bindings;
    this.rows = [0, 1, 2].map((row) =>
      bindings
        .map((_, i) => i)
        .filter((i) => bindings[i].row === row)
        .sort((a, b) => bindings[a].order - bindings[b].order),
    );
    this.spines = bindings.map((_, i) => {
      const row = this.bindings[i].row;
      const col = this.rows[row].indexOf(i);
      const step = 138 / this.rows[row].length;
      const rand = rng(46891 + i * 147);
      const h = 43 + Math.floor(rand() * 6);
      const w = Math.min(32, Math.floor(step)),
        x = 23 + Math.floor((col + 0.5) * step - w / 2),
        y = 107 + row * 61 - h;
      const tone = [
        [0, 0, 5, 2, 2, 5, 0, 5],
        [3, 5, 5, 5, 5, 3, 2, 4],
        [1, 1, 4, 1, 4, 1, 1, 3],
      ][row][col];
      return { id: i, x, y, w, h, colors: palette[tone] };
    });
    this.make = make;
    this.count = bindings.length;
  }
  pick(x: number, y: number) {
    return this.hits.findLast((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h)?.id;
  }
  draw(c: Ctx, state: State, width: number, height: number, names: string[] = [], opening?: Opening) {
    this.hits = [];
    const has = (id: Tool) => (this.enabled ? this.enabled.includes(id) : id !== 'music');
    const scale = Math.max(width / 758, height / 435, Math.min(width / 640, height / 360));
    const { mx, my, pan, night, t, hover, pull, pet, zoom, cx, cy } = opening
      ? cameraFor(state, opening, scale, width, height)
      : state;
    const s = scale * zoom;
    const originX = width / 2 - (cx + pan) * s,
      originY = height / 2 - cy * s;
    const vanX = 320 + mx * 35,
      vanY = 154 + my * 20;
    const layer = (k: number) => {
      const x = mx * (1 - k) * 35,
        y = my * (1 - k) * 20;
      c.setTransform(s, 0, 0, s, originX + x * s, originY + y * s);
      const hit = (id: Hit['id'], l: number, b: number, w: number, h: number) => {
        this.hits.push({ id, x: originX + (l + x) * s, y: originY + (b + y) * s, w: w * s, h: h * s });
      };
      // Back corners of a box are farther from the camera, on rays to the vanishing point.
      const box = (l: number, b: number, w: number, h: number, d: number, side: string, top: string) => {
        const v = 1 / (1 + (d * k) / 410);
        const x1 = vanX - x + (l - vanX + x) * v,
          x2 = x1 + w * v,
          y1 = vanY - y + (b - vanY + y) * v,
          y2 = y1 + h * v;
        if (l < x1) poly(c, side, [l + w, b], [x2, y1], [x2, y2], [l + w, b + h]);
        if (l > x1) poly(c, side, [l, b], [x1, y1], [x1, y2], [l, b + h]);
        if (b > y1) poly(c, top, [l, b], [x1, y1], [x2, y1], [l + w, b]);
        if (b + h < y2) poly(c, top, [l, b + h], [x1, y2], [x2, y2], [l + w, b + h]);
        rect(c, l, b, w, h, side);
      };
      return { hit, box };
    };
    const sprite = (
      key: string,
      w: number,
      h: number,
      paint: (p: Ctx) => void,
      x = 0,
      y = 0,
      density = 1,
    ) => {
      if (!this.cache.has(key)) {
        const surface = this.make(w, h);
        const p = surface.getContext('2d')!;
        p.imageSmoothingEnabled = false;
        paint(p);
        this.cache.set(key, surface);
      }
      c.drawImage(this.cache.get(key)!, x, y, w / density, h / density);
    };
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingEnabled = false;
    rect(c, 0, 0, width, height, '#190e1b');
    layer(1);
    sprite(
      'wall',
      900,
      500,
      (p) => {
        p.translate(130, 65);
        timberWall(p);
      },
      -130,
      -65,
    );
    const frame = layer(0.99);
    frame.box(179, 26, 285, 212, 22, wood[0], wood[1]);
    if (this.switchable) frame.hit('window', 190, 37, 263, 185);
    c.save();
    c.beginPath();
    c.rect(187, 33, 267, 194);
    c.clip();
    const view = scenery[this.view];
    const key = this.view + ':' + night;
    layer(0.03);
    sprite('sky' + key, 640, 360, (p) => view.sky(p, night));
    layer(0.19);
    sprite('distant' + key, 640, 300, (p) => view.distant(p, night));
    layer(0.4);
    sprite('near' + key, 640, 300, (p) => view.near(p, night));
    view.animate(c, t, night);
    c.restore();
    layer(0.99);
    for (const x of [180, 453]) board(c, x, 25, 10, 208, 3, x, true);
    board(c, 178, 26, 285, 11, 3, 77);
    board(c, 176, 222, 291, 15, 4, 45);
    for (const x of [219, 421]) {
      rect(c, x, 35, 6, 188, '#412027');
      rect(c, x + 4, 36, 2, 187, '#ab602e');
    }
    rect(c, 189, 67, 264, 5, '#49232a');
    rect(c, 189, 70, 264, 2, '#96502c');
    if (!night) light(c, 367, 92, 167, '#ffdc682b');
    const shelf = layer(1.19);
    shelf.box(6, 45, 169, 218, 42, '#43202a', '#5d2826');
    sprite('shelf', 205, 276, shelfBase);
    if (has('shelf')) shelf.hit('shelf', 6, 41, 171, 198);
    if (has('archive')) shelf.hit('archive', 7, 239, 169, 26);
    const lettering: Array<() => void> = [];
    const paintLabel = (i: number) => {
      const { w, h, colors } = this.spines[i];
      sprite('label' + i, w, h, (p) => spine(p, w, h, i, colors));
    };
    const drawSpine = (i: number, amount: number) => {
      const { x, y, w, h } = this.spines[i];
      if (opening?.spine?.id === i) {
        rect(c, x, y, w, h, '#130914c9');
        return;
      }
      const f = 1 + amount * 0.018;
      const dx = (x - vanX) * (f - 1),
        dy = (y - vanY) * (f - 1);
      if (amount > 0) {
        rect(c, x, y, w, h, '#150a13af');
        const edge = x + dx + w * f;
        poly(c, '#5a3328', [edge, y + dy], [x + w, y], [x + w, y + h], [edge, y + dy + h * f]);
        if (y > vanY) poly(c, '#fade92', [x + dx, y + dy], [x, y], [x + w, y], [edge, y + dy]);
      }
      c.save();
      c.translate(x + dx, y + dy);
      c.scale(f, f);
      paintLabel(i);
      lettering.push(() => {
        c.save();
        c.translate(x + dx, y + dy);
        c.scale(f, f);
        gild(c, w, h, this.bindings[i].label);
        c.restore();
      });
      if (amount > 0.02) {
        rect(c, 0, 0, w, h, '#ffed7a29');
        c.strokeStyle = '#ffe297';
        c.lineWidth = 1;
        c.strokeRect(0, 0, w, h);
      }
      c.restore();
      if (has('shelf')) shelf.hit(i, x, y, w, h);
    };
    for (let i = 0; i < this.count; i++) if (i !== hover) drawSpine(i, 0);
    for (let j = 0; j < 3; j++) {
      const b = 57 + 61 * j;
      const shade = c.createLinearGradient(0, b, 0, b + 51);
      shade.addColorStop(0, '#14081996');
      shade.addColorStop(0.51, '#18092105');
      shade.addColorStop(1, '#0d06175c');
      c.fillStyle = shade;
      c.fillRect(21, b, 140, 51);
    }
    if (hover >= 0 && hover < this.count) drawSpine(hover, pull);
    const chart = layer(1.07);
    sprite(
      'chart',
      165,
      162,
      (p) => {
        p.translate(-465, -39);
        framedMap(p);
      },
      465,
      39,
    );
    const terrain = this.terrain();
    chartSurface(c, terrain, wallMap.x + 4, wallMap.y + 4, wallMap.w - 8, wallMap.h - 8);
    if (has('map')) chart.hit('map', wallMap.x - 10, wallMap.y - 5, wallMap.w + 20, wallMap.h + 11);
    const sill = layer(1.29);
    sill.box(185, 223, 270, 15, 31, wood[0], wood[4]);
    board(c, 184, 224, 273, 13, 4, 66);
    for (const x of [189, 451]) rivet(c, x, 229);
    sprite('poppy', 40, 64, drawPoppy, 225, 160);
    sill.hit('pot', 223, 160, 44, 64);
    const now = new Date();
    if (has('clock')) {
      const minute = localMinute(now);
      if (this.clockMinute !== minute) {
        this.cache.delete('clock');
        this.clockMinute = minute;
      }
      const scale = 1.25;
      const w = clockSize.w * scale,
        h = clockSize.h * scale;
      const left = 274,
        top = 224 - h;
      rect(c, left + 5, 221, w - 8, 3, '#210f2470');
      sprite('clock', clockSize.w, clockSize.h, (p) => drawClock(p, minute), left, top, 1 / scale);
      sill.hit('clock', left - 1, top, w + 2, h);
    }
    cat(c, 388, 222, t, pet);
    sill.hit('cat', 361, 166, 69, 58);
    if (night) {
      c.save();
      layer(0.99);
      c.beginPath();
      c.rect(-185, -96, 1030, 560);
      c.rect(190, 37, 263, 185);
      c.clip('evenodd');
      c.fillStyle = '#10163c8c';
      c.fillRect(-185, -96, 1030, 560);
      c.restore();
      light(c, 342, 141, 135, '#4c91d532');
    } else {
      light(c, 324, 189, 220, '#ffbd4e29');
      poly(c, '#ffdf7410', [352, 37], [395, 37], [218, 247], [99, 247]);
    }
    layer(1.19);
    names.forEach((name, i) => nameplate(c, name, i));
    for (const draw of lettering) draw();
    layer(1.07);
    const lampX = panelRow.x + tile * (has('notice') ? 2.5 : 1.5);
    const lampY = panelRow.y + tile / 2;
    if (night) {
      light(c, lampX, lampY - 20, 110, '#ff9d2c72');
      // Preserve the ink on the chart while catching the lamp on its wooden frame.
      c.save();
      c.globalAlpha = 0.52;
      chartSurface(c, terrain, wallMap.x + 4, wallMap.y + 4, wallMap.w - 8, wallMap.h - 8);
      c.restore();
    }
    // Keep the inset flush with the wall even when the map moves with parallax.
    layer(1);
    rect(c, lampX - tile / 2, lampY - tile / 2, tile, tile, '#28161e');
    rect(c, lampX - tile / 2 + 3, lampY - tile / 2 + 3, tile - 6, tile - 6, '#6b3521');
    c.save();
    c.translate(lampX, lampY);
    c.scale(42 / 36, 42 / 36);
    wallLight(c, 0, 0, night);
    c.restore();
    light(c, lampX, lampY, night ? 59 : 32, night ? '#ffc23599' : '#ffdf7744');
    if (has('notice')) {
      layer(1.07);
      const days = state.started === undefined ? undefined : uptime(state.started, now.getTime()).days;
      noticeSign(c, days, night);
      chart.hit('notice', panelRow.x, panelRow.y, tile * 2, tile);
    }
    this.projectSlots = [];
    this.projectArrows = [];
    if (this.projects.length) {
      const rack = layer(1.1);
      const left = rackLeft(this.projects.length);
      rack.hit('projects', left, rackTop, Math.min(3, this.projects.length) * tile, rackHeight);
      c.save();
      c.translate(left, rackTop);
      const {
        margin,
        pitch,
        scale: frameScale,
        visible,
      } = drawRack(c, this.projects.length, this.rackPosition, night, (index) => {
        sprite(
          'frame' + index + night,
          tile * 3,
          rackHeight * 3,
          (p) => {
            p.scale(3, 3);
            drawFrame(p, this.projects[index], night);
          },
          0,
          0,
          3,
        );
      });
      const { a, d, e, f } = c.getTransform();
      if (margin)
        this.projectArrows = [-3, 3 * tile - margin - 1].map((x) => ({
          x: e + x * a,
          y: f + 10 * d,
          w: (margin + 4) * a,
          h: 34 * d,
        }));
      this.projectSlots = Array.from({ length: visible }, (_, i) => ({
        x: e + (margin + i * pitch + 3 * frameScale) * a,
        y: f + 49 * (1 - frameScale) * d,
        w: (tile - 6) * frameScale * a,
        h: rackHeight * frameScale * d,
      }));
      c.restore();
    }
    layer(1.28);
    sprite(
      'canopy' + night,
      720,
      205,
      (p) => {
        p.translate(30, 70);
        canopy(p, night);
      },
      -30,
      -70,
    );
    layer(1.52);
    lantern(c, 207, 103, night);
    if (night) {
      light(c, 204, 109, 118, '#ffa31e77');
      layer(1.23);
      light(c, lampX, lampY + 22, 67, '#ffb54452');
    }
    layer(1.68);
    sprite(
      'table',
      900,
      430,
      (p) => {
        p.translate(130, 0);
        desktop(p);
      },
      -130,
      0,
    );
    if (night) {
      poly(
        c,
        '#130d3544',
        [163, 238],
        [477, 238],
        [555, 264],
        [715, 355],
        [797, 430],
        [-158, 430],
        [0, 320],
        [98, 263],
      );
    }
    if (night) light(c, 221, 274, 129, '#ffb44b66');
    const table = layer(1.88);
    stillLife(c, t, night);
    if (has('search')) {
      drawMagnifier(c, night);
      const { x, y, w, h } = lensBounds;
      table.hit('search', x, y, w, h);
    }
    this.desk = undefined;
    if (opening?.source !== 'desk') {
      drawDeskBook(c, deskPose(width, height, 1, 316, 270), night, mx);
    }
    if (has('book')) table.hit('book', 219, 235, 188, 83);
    if (has('music')) {
      c.save();
      c.translate(-14, 32);
      phonograph(c, t, state.playing);
      c.restore();
      table.hit('music', 34, 247, 60, 46);
      table.hit('music', 68, 290, 88, 49);
    } else {
      if (night) light(c, 117, 284, 46, '#a172ed48');
      crystal(c, night);
    }
    if (has('letter')) {
      if (opening?.source !== 'letter') envelope(c, night);
      const { x, y, w, h } = envelopeBounds;
      table.hit('letter', x, y, w, h);
    }
    if (has('compass')) {
      compass(c, t);
      table.hit('compass', 464, 276, 47, 32);
    }
    layer(1.57);
    const rand = rng(10);
    for (let i = 0; i < 45; i++) {
      const x = 40 + rand() * 560 + Math.sin(t * 0.4 + i) * 7,
        y = 260 - ((rand() * 202 + t * (1 + rand() * 4)) % 224);
      c.globalAlpha = 0.15 + (0.5 * (Math.sin(t + i) + 1)) / 2;
      rect(c, x, y, i % 4 === 0 ? 1.6 : 1, i % 4 === 0 ? 1.6 : 1, '#ffe38e');
    }
    c.globalAlpha = 1;
    c.setTransform(1, 0, 0, 1, 0, 0);
    const edge = c.createRadialGradient(
      width / 2,
      height * 0.47,
      Math.min(width, height) * 0.23,
      width / 2,
      height * 0.5,
      Math.hypot(width, height) * 0.58,
    );
    if (opening?.source === 'desk') {
      const pose = deskPose(
        width,
        height,
        s,
        originX + (316 - mx * 30.8) * s,
        originY + (270 - my * 17.6) * s,
        opening,
      );
      this.desk = pose;
      rect(c, 0, 0, width, height, 'rgba(23,10,27,' + pose.dim + ')');
      // Once the live listing covers it, retire the miniature, including its offscreen leaf.
      c.save();
      c.globalAlpha = Math.max(0, Math.min(1, (0.94 - opening.progress) / 0.12));
      drawDeskBook(c, pose, night, mx);
      c.restore();
    } else if (opening?.source === 'letter') {
      envelope(
        c,
        night,
        opening.progress,
        (x, y) => [originX + (x - mx * 30.8) * s, originY + (y - my * 17.6) * s],
        opening.ratio,
      );
    } else if (opening?.source === 'shelf')
      drawOpening(
        c,
        opening,
        s,
        (k, x, y) => [originX + (x + mx * (1 - k) * 35) * s, originY + (y + my * (1 - k) * 20) * s],
        (i) => {
          paintLabel(i);
          const { w, h } = this.spines[i];
          gild(c, w, h, this.bindings[i].label);
        },
      );
    c.save();
    if (opening && opening.source !== 'map') {
      const exposure = Math.min(1, Math.max(0, (opening.progress - 0.18) / 0.52));
      c.globalAlpha = 1 - exposure * exposure * (3 - 2 * exposure);
    }
    if (night) {
      rect(c, 0, 0, width, height, '#13163822');
      light(c, originX + (203 - mx * 30.8) * s, originY + (265 - my * 17.6) * s, 115 * s, '#ffaf412c');
    }
    edge.addColorStop(0, '#16091b00');
    edge.addColorStop(0.63, '#17091c22');
    edge.addColorStop(1, '#0a0614ce');
    c.fillStyle = edge;
    c.fillRect(0, 0, width, height);
    c.restore();
    if (opening?.source === 'map') {
      liftChart(c, terrain, opening, s, [
        originX + (wallMap.x + wallMap.w / 2 - mx * 0.07 * 35) * s,
        originY + (wallMap.y + wallMap.h / 2 - my * 0.07 * 20) * s,
      ]);
    }
  }
}
