import { canopy, crystal, wallLight } from './decor.ts';
import { drawMagnifier, lensBounds } from './magnifier.ts';
import { anchors, paintAtlas } from './atlas.ts';
// The room is authored in pixels at a reference camera. A layer at distance z
// has inverse depth k = focalLength / z. Off-axis perspective keeps verticals straight.
import type { Tool } from './config';
import { cameraFor, drawOpening, wallMap, chartSurface, liftChart, type Opening } from './opening.ts';
export type Target = Tool | 'cat' | 'pot';
export type Binding = { row: number; order: number; label: string };
export type Hit = { id: Target | number; x: number; y: number; w: number; h: number };
type Ctx = CanvasRenderingContext2D;
type XY = [number, number];
type Factory = (width: number, height: number) => HTMLCanvasElement;
export type State = {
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
function rng(seed: number) {
  let n = seed;
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const rect = (c: Ctx, x: number, y: number, w: number, h: number, color: string) => {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
};
function poly(c: Ctx, color: string, ...pts: XY[]) {
  c.fillStyle = color;
  c.beginPath();
  for (const [x, y] of pts) c.lineTo(x, y);
  c.closePath();
  c.fill();
}
function light(c: Ctx, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + '00');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
function pixelLine(c: Ctx, x: number, y: number, X: number, Y: number, size: number, color: string) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y)) / size));
  for (let i = 0; i <= n; i++)
    rect(c, Math.round(x + ((X - x) * i) / n), Math.round(y + ((Y - y) * i) / n), size, size, color);
}
function tree(c: Ctx, x: number, y: number, h: number, p: string[]) {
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
function sky(c: Ctx, night: boolean) {
  const rand = rng(39);
  const grad = c.createLinearGradient(0, 20, 0, 172);
  const stops = night
    ? ['#121638', '#293878', '#675997', '#e18992']
    : ['#319ec7', '#75d5e7', '#ffdf9c', '#ffae66'];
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
function mountain(c: Ctx, night: boolean) {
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
function valley(c: Ctx, night: boolean) {
  const rand = rng(41);
  const pine = night ? ['#192841', '#293e56', '#406273'] : ['#1b5750', '#498054', '#94af5a'];
  const grass = night
    ? ['#163441', '#284754', '#496464', '#759478']
    : ['#265849', '#538046', '#95b94e', '#d2db69'];
  const water = night
    ? ['#202f51', '#324975', '#5b8cb5', '#c5eafa']
    : ['#2084a3', '#39adc3', '#95dad4', '#fff4bd'];
  rect(c, 127, 154, 380, 110, water[0]);
  for (let i = 0; i < 520; i++) {
    const x = Math.floor(133 + rand() * 360),
      y = 155 + Math.floor(rand() * 95);
    rect(
      c,
      x,
      y,
      1 + rand() * 15,
      rand() * 2 + 1,
      water[Math.abs(x - 376) < rand() * 20 ? 3 : rand() > 0.7 ? 2 : 1],
    );
  }
  for (let i = 0; i < 153; i++) {
    const x = 133 + Math.floor(rand() * 360);
    tree(c, x, 157 + Math.floor(rand() * 5), 4 + Math.floor(rand() * 9), pine);
  }
  for (const [start, end, y] of [
    [143, 330, 160],
    [374, 511, 171],
    [141, 293, 184],
    [390, 497, 191],
    [122, 248, 212],
    [401, 492, 216],
  ]) {
    for (let x = start; x < end; x += 4) {
      const top =
        Math.floor((y - 16 * Math.sin(((x - start) / (end - start)) * Math.PI) - rand() * 5) / 3) * 3;
      const base = y + Math.round(rand() * 3) * 2;
      rect(c, x, top, 4, base - top + 6, grass[0]);
      rect(c, x, top, 4, base - top + 3, grass[1]);
      rect(c, x, top, 4, 4, grass[2]);
      rect(c, x, top, 4, 2, grass[3]);
      if (rand() > 0.52) tree(c, x, top + 3, 5 + Math.floor(rand() * 16), pine);
    }
  }
  // Mill on a terraced grassy island.
  for (let i = 0; i < 5; i++) {
    const w = 56 - i * 8;
    rect(c, 308 - w / 2, 180 - 4 * i, w, 5, grass[0]);
    rect(c, 308 - w / 2, 180 - 4 * i, w, 3, grass[2]);
    rect(c, 308 - w / 2, 180 - 4 * i, w, 1, grass[3]);
  }
  const tower = night ? '#b0948f' : '#fff0c6';
  rect(c, 298, 143, 17, 23, '#6b4241');
  rect(c, 300, 143, 14, 22, tower);
  rect(c, 300, 143, 3, 22, '#c18967');
  rect(c, 296, 142, 21, 5, '#643537');
  rect(c, 298, 139, 17, 5, '#ae4040');
  rect(c, 301, 136, 11, 4, '#c45138');
  rect(c, 304, 133, 5, 4, '#eb7a3e');
  rect(c, 304, 158, 5, 7, '#713729');
  rect(c, 303, 151, 4, 4, night ? '#ffce73' : '#6c5250');
  for (let i = 0; i < 2; i++) {
    const x = 320 + i * 15,
      y = 161 + i * 4;
    rect(c, x, y - 7, 11, 8, tower);
    rect(c, x - 2, y - 10, 15, 5, '#983a32');
    rect(c, x + 1, y - 13, 9, 4, '#dc6037');
    rect(c, x + 3, y - 4, 4, 4, night ? '#ffd079' : '#6e4434');
  }
  for (let i = 0; i < 20; i++)
    tree(c, 163 + Math.floor(i * 3.1), 235, Math.round(rand() * 60) + 32, pine);
  for (let i = 0; i < 16; i++) tree(c, 426 + i * 4, 233, Math.round(rand() * 40) + 35, pine);
}
function blade(c: Ctx, t: number, night: boolean) {
  for (let j = 0; j < 4; j++) {
    const a = t * 0.34 + (j * Math.PI) / 2 + 0.6;
    const dx = Math.cos(a),
      dy = Math.sin(a);
    for (let i = 0; i < 20; i++) {
      const x = Math.round(306 + i * dx),
        y = Math.round(145 + i * dy);
      if (i > 5) rect(c, x - 1, y - 1, 3, 3, night ? '#bc9f8f' : '#ffefbd');
      rect(c, Math.round(x + dy), Math.round(y - dx), 1.5, 1.5, '#673b34');
    }
  }
  rect(c, 304, 143, 5, 5, '#633d35');
  rect(c, 305, 144, 3, 3, '#df9756');
}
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
function wall(c: Ctx) {
  const rand = rng(93);
  for (let i = -4; i < 25; i++) {
    const y = i * 18;
    for (let x = -146 + (i % 2) * 43; x < 720; x += 88) {
      board(c, x, y, 88, 18, rand() > 0.6 ? 3 : 2, Math.floor(rand() * 432));
    }
  }
  for (let x = -100; x < 778; x += 44) board(c, x, 259, 44, 165, 2, x, true);
  rect(c, 175, 11, 296, 229, dark);
  for (const x of [-16, 166, 450, 630]) {
    board(c, x, -24, 26, 311, 2, x + 50, true);
    board(c, x + 4, -20, 17, 311, 3, x + 500, true);
    for (const y of [30, 210, 243]) {
      board(c, x - 1, y, 28, 10, 2, y);
      rivet(c, x + 4, y + 3);
      rivet(c, x + 20, y + 3);
    }
  }
  board(c, -122, -8, 910, 39, 2, 500);
  board(c, -122, 24, 910, 9, 3, 560);
  rect(c, -122, 33, 910, 12, '#230f2055');
  for (let x = 15; x < 700; x += 110) {
    rect(c, x, -6, 9, 35, '#291824');
    rect(c, x + 2, -6, 5, 34, '#533538');
    rivet(c, x + 3, 19);
  }
  rect(c, -150, 0, 980, 385, '#1c0d2633');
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
function pot(c: Ctx, x: number, y: number) {
  rect(c, x - 15, y - 20, 30, 20, '#562329');
  rect(c, x - 13, y - 19, 26, 17, '#9a382b');
  rect(c, x - 11, y - 16, 18, 14, '#c15234');
  rect(c, x - 17, y - 22, 34, 7, '#652a27');
  rect(c, x - 16, y - 21, 31, 4, '#d47142');
  rect(c, x - 14, y - 21, 23, 1, '#ffab5e');
  for (let j = 0; j < 3; j++) {
    const h = [43, 55, 47][j],
      s = x + j * 10 - 11;
    rect(c, s, y - h, 3, h - 23, '#38542d');
    rect(c, s + 1, y - h, 1, h - 22, '#b2c746');
    rect(c, s - 6, y - h + 13, 7, 4, '#71882e');
    rect(c, s + 3, y - h + 9, 6, 5, '#8bb53a');
    rect(c, s - 6, y - h, 14, 6, '#881e25');
    rect(c, s - 3, y - h - 4, 8, 13, '#f64629');
    rect(c, s - 6, y - h, 14, 4, '#ff5728');
    rect(c, s - 4, y - h - 2, 4, 3, '#ff9074');
    rect(c, s - 1, y - h + 1, 4, 3, '#ffda58');
  }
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
function chestFace(c: Ctx, x: number, y: number) {
  rect(c, x, y, 104, 58, dark);
  for (let i = 0; i < 4; i++) board(c, x + 3, y + 3 + i * 13, 98, 13, 4, i * 7);
  for (const i of [4, 86]) {
    rect(c, x + i, y, 13, 58, dark);
    rect(c, x + i + 1, y + 2, 11, 53, '#4b3540');
    rect(c, x + i + 2, y + 2, 3, 53, '#775250');
    for (const j of [6, 31, 47]) rivet(c, x + i + 5, y + j);
  }
  rect(c, x, y + 19, 104, 8, '#1c1220');
  rect(c, x + 3, y + 20, 98, 1, '#e97e32');
  rect(c, x + 41, y + 14, 22, 23, dark);
  rect(c, x + 43, y + 16, 18, 19, gold[2]);
  rect(c, x + 44, y + 17, 15, 15, gold[4]);
  rect(c, x + 45, y + 17, 11, 2, gold[5]);
  rect(c, x + 49, y + 21, 6, 6, dark);
  rect(c, x + 51, y + 25, 2, 5, dark);
  for (const i of [1, 90])
    for (const j of [1, 46]) {
      rect(c, x + i, y + j, 12, 10, gold[1]);
      rect(c, x + i, y + j, 11, 7, gold[3]);
      rivet(c, x + i + 4, y + j + 2);
    }
}
function quadPoint(a: XY, b: XY, t: number): XY {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
function book(c: Ctx, x: number, y: number, k: number, face = 0, shade = 0) {
  const front = y + 37 + 14 * face,
    back = y - 32 - 27 * face;
  const a = 90,
    b = 65 + 25 * face;
  poly(
    c,
    '#280e187f',
    [x - 103, front + 14],
    [x - b - 9, back + 14],
    [x + b + 8, back + 14],
    [x + 101, front + 14],
  );
  for (const side of [-1, 1]) {
    const hingeTop: XY = [x, back + 6],
      hingeBottom: XY = [x, front + 4];
    const tipTop: XY = [x + side * (b + k), back - 3],
      tipBottom: XY = [x + side * (a + k), front - 4];
    for (const [offset, color, extra] of [
      [10, '#361824', 6],
      [8, '#992d23', 5],
      [6, '#714023', 2],
      [4, '#b8894c', 2],
      [3, '#fcd690', 1],
      [2, '#e7a558', 0],
    ] as const) {
      poly(
        c,
        color,
        [x, back + offset],
        [tipTop[0] + extra * side, tipTop[1] + offset - 3],
        [tipBottom[0] + extra * side, tipBottom[1] + offset],
        [x, front + offset + 5],
      );
    }
    const at = (u: number, v: number): XY => {
      const blend = v / (1.32 - 0.32 * v);
      const p = quadPoint(quadPoint(hingeTop, tipTop, u), quadPoint(hingeBottom, tipBottom, u), blend);
      p[1] -= Math.min(1, u * 4, (1 - u) * 2) * 5;
      return p;
    };
    const patch = (u: number, v: number, w: number, h: number, color: string) =>
      poly(c, color, at(u, v), at(u + w, v), at(u + w, v + h), at(u, v + h));
    const colors =
      side === -1
        ? ['#d5964e', '#ffcd78', '#ffe19b', '#ffedb0']
        : ['#bc7038', '#efb665', '#ffda89', '#fdd481'];
    for (const [i, j] of [
      [0, 0.04],
      [0.04, 0.12],
      [0.12, 0.25],
      [0.25, 0.5],
      [0.5, 0.99],
    ])
      patch(i, 0, j - i, 1, colors[i === 0 ? 0 : i === 0.04 ? 1 : i === 0.12 ? 2 : 3]);
    patch(0.025, 0.02, 0.02, 0.95, '#8741254d');
    if (side < 0) {
      // Illuminated miniature landscape on the left page.
      patch(0.18, 0.13, 0.67, 0.47, '#b17a35');
      patch(0.2, 0.16, 0.63, 0.41, '#72b7c0');
      patch(0.56, 0.22, 0.12, 0.13, '#fff099');
      patch(0.21, 0.43, 0.6, 0.13, '#6f9b46');
      for (let i = 0; i < 4; i++) {
        patch(0.24 + i * 0.13, 0.4 - (i % 3) * 0.046, 0.1, 0.12 + (i % 3) * 0.046, '#406d4b');
      }
      patch(0.41, 0.33, 0.15, 0.17, '#f4c87e');
      patch(0.39, 0.29, 0.2, 0.067, '#c45127');
      patch(0.43, 0.25, 0.12, 0.05, '#b43920');
      patch(0.45, 0.41, 0.04, 0.09, '#643522');
      for (let i = 0; i < 3; i++) patch(0.2, 0.67 + i * 0.078, i === 2 ? 0.33 : 0.62, 0.028, '#995324');
    } else {
      patch(0.2, 0.145, 0.53, 0.048, '#a24121');
      patch(0.2, 0.225, 0.41, 0.026, '#ac5324');
      const rand = rng(101);
      for (let i = 0; i < 7; i++) {
        const u = 0.13 + rand() * 0.13,
          v = 0.34 + i * 0.08;
        patch(u, v, 0.26, 0.027, '#8b542a');
        patch(u + 0.3, v, 0.22 + rand() * 0.12, 0.027, '#95552d');
      }
    }
    if (shade) patch(0, 0, 1, 1, 'rgba(31,20,31,' + shade + ')');
  }
  poly(
    c,
    '#9d2031',
    [x + 32, front - 8],
    [x + 41, front - 9],
    [x + 45, front + 16],
    [x + 39, front + 12],
    [x + 35, front + 18],
  );
  poly(
    c,
    '#ee4428',
    [x + 32, front - 8],
    [x + 36, front - 8],
    [x + 39, front + 12],
    [x + 35, front + 18],
  );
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
function timepiece(c: Ctx, t: number) {
  const x = 292,
    y = 204;
  rect(c, x - 20, y + 15, 40, 4, dark);
  rect(c, x - 18, y + 14, 36, 3, wood[5]);
  rect(c, x - 16, y, 32, 15, wood[1]);
  oval(c, x, y, 17, 17, dark);
  oval(c, x, y, 15, 15, wood[4]);
  oval(c, x, y, 13, 13, gold[4]);
  oval(c, x, y, 12, 12, '#f7dea2');
  for (let i = 0; i < 12; i++)
    rect(
      c,
      x + Math.round(10 * Math.cos((i * Math.PI) / 6)),
      y + Math.round(10 * Math.sin((i * Math.PI) / 6)),
      1,
      2,
      wood[2],
    );
  pixelLine(c, x, y, x + 5, y - 6, 2, dark);
  pixelLine(c, x, y, x - 5, y - 3, 2, dark);
  pixelLine(c, x, y, x + 8 * Math.cos(t * 0.5), y + 8 * Math.sin(t * 0.5), 1, '#bb3331');
  rect(c, x - 1, y - 1, 3, 3, gold[2]);
}
function letter(c: Ctx) {
  const corners: XY[] = [
    [511, 293],
    [561, 287],
    [587, 311],
    [530, 321],
  ];
  poly(c, '#441d216b', ...corners.map(([x, y]): XY => [x + 1, y + 4]));
  poly(c, '#73301b', ...corners);
  poly(c, '#ffdfa1', [514, 294], [560, 289], [584, 310], [531, 319]);
  poly(c, '#df9b58', [514, 294], [560, 289], [553, 307], [547, 308]);
  poly(c, '#fff1be', [514, 294], [560, 288], [552, 304], [547, 305]);
  pixelLine(c, 532, 317, 542, 305, 1, '#c27a39');
  pixelLine(c, 555, 302, 582, 309, 1, '#c27a39');
  oval(c, 550, 305, 7, 5, '#862328');
  oval(c, 550, 304, 6, 4, '#c43d2a');
  rect(c, 548, 302, 3, 2, '#ffb660');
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
function lakeLife(c: Ctx, t: number, night: boolean) {
  const x = Math.round(324 + Math.sin(t * 0.099) * 35),
    y = 192 + Math.round(Math.sin(t * 1.7));
  const glow = night ? '#ffcb77' : '#fff2ba';
  rect(c, x - 11, y + 3, 22, 1, glow);
  rect(c, x - 6, y + 5, 10, 1, glow);
  rect(c, x - 8, y, 17, 2, wood[1]);
  rect(c, x - 6, y + 2, 12, 1, dark);
  rect(c, x, y - 14, 1, 14, wood[0]);
  for (let i = 0; i < 6; i++) rect(c, x - 2 - i, y - 13 + i * 2, 2 + i, 2, glow);
  poly(c, '#c3583b', [x + 2, y - 12], [x + 2, y - 2], [x + 8, y - 2]);
  if (night) light(c, x, y - 3, 14, '#ffbb5577');
  for (let i = 0; i < 7; i++) {
    const a = (t * 0.23 + i * 0.21) % 1;
    const u = Math.round(248 + i * 25 + Math.sin(t + i) * 4),
      v = Math.round(184 - a * 24);
    if (night) {
      light(c, u, v, 5, '#e1ff6799');
      rect(c, u, v, 1, 1, '#ffffb2');
    } else {
      rect(c, u, v, 3, 1, '#f5bd79');
      rect(c, u + 2, v - 1, 2, 1, '#fff3b4');
    }
  }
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
  hits: Hit[] = [];
  count: number;
  private cache = new Map<string, HTMLCanvasElement>();
  bindings: Binding[];
  rows: number[][];
  spines: NonNullable<Opening['spine']>[];
  enabled?: Tool[];
  friendCount: number;
  verticalMap = false;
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
    const sprite = (key: string, w: number, h: number, paint: (p: Ctx) => void, x = 0, y = 0) => {
      if (!this.cache.has(key)) {
        const surface = this.make(w, h);
        const p = surface.getContext('2d')!;
        p.imageSmoothingEnabled = false;
        paint(p);
        this.cache.set(key, surface);
      }
      c.drawImage(this.cache.get(key)!, x, y);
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
        wall(p);
      },
      -130,
      -65,
    );
    const frame = layer(0.99);
    frame.box(179, 26, 285, 212, 22, wood[0], wood[1]);
    c.save();
    c.beginPath();
    c.rect(187, 33, 267, 194);
    c.clip();
    layer(0.03);
    sprite('sky' + night, 640, 360, (p) => sky(p, night));
    layer(0.19);
    sprite('mountains' + night, 640, 300, (p) => mountain(p, night));
    layer(0.4);
    sprite('lake' + night, 640, 300, (p) => valley(p, night));
    blade(c, t, night);
    lakeLife(c, t, night);
    for (let j = 0; j < 15; j++) {
      const x = 254 + ((j * 17) % 145);
      rect(c, x, 181 + ((j * 31) % 38), 3 + Math.sin(t * 2 + j) * 3, 1, night ? '#c7e6ff' : '#fffad5');
    }
    for (let i = 0; i < 3; i++) {
      const x = 240 + ((t * 3 + i * 8) % 155),
        y = 87 + (i % 2) * 4 + Math.sin(t + i);
      const u = Math.round(Math.sin(t * 4 + i));
      pixelLine(c, x, y, x - 3, y - u, 1, '#524158');
      pixelLine(c, x, y, x + 3, y - u, 1, '#524158');
    }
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
    const trunk = layer(1.23);
    trunk.box(495, 206, 104, 58, 47, '#321b24', '#86422a');
    for (let i = 0; i < 3; i++) board(c, 482 + 5 * i, 198 + 3 * i, 90, 4, 3, i);
    chestFace(c, 495, 206);
    const sill = layer(1.29);
    sill.box(185, 223, 270, 15, 31, wood[0], wood[4]);
    board(c, 184, 224, 273, 13, 4, 66);
    for (const x of [189, 451]) rivet(c, x, 229);
    pot(c, 245, 224);
    sill.hit('pot', 222, 163, 44, 63);
    if (has('clock')) {
      timepiece(c, t);
      sill.hit('clock', 271, 185, 42, 39);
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
    const lampX = wallMap.x + wallMap.w / 2;
    const lampY = wallMap.y + wallMap.h + 37;
    if (night) {
      light(c, lampX, lampY - 20, 110, '#ff9d2c72');
      // Preserve the ink on the chart while catching the lamp on its wooden frame.
      c.save();
      c.globalAlpha = 0.52;
      chartSurface(c, terrain, wallMap.x + 4, wallMap.y + 4, wallMap.w - 8, wallMap.h - 8);
      c.restore();
    }
    wallLight(c, lampX, lampY, night);
    light(c, lampX, lampY, night ? 59 : 32, night ? '#ffc23599' : '#ffdf7744');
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
      light(c, 553, 209, 67, '#ffb54452');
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
    if (opening?.source !== 'desk') book(c, 316, 270, 3 * mx);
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
      letter(c);
      table.hit('letter', 511, 287, 76, 35);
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
    if (opening && opening.source !== 'map')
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
        (face, shade) => book(c, 0, 0, 3 * mx, face, shade),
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
