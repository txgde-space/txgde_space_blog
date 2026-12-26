import { light, rect, rng, poly, pixelLine, type Ctx } from '../../pixels.ts';
import { sky, mountain, tree, type WindowScene } from '../landscape.ts';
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
function lakeLife(c: Ctx, t: number, night: boolean) {
  const x = Math.round(324 + Math.sin(t * 0.099) * 35),
    y = 192 + Math.round(Math.sin(t * 1.7));
  const glow = night ? '#ffcb77' : '#fff2ba';
  rect(c, x - 11, y + 3, 22, 1, glow);
  rect(c, x - 6, y + 5, 10, 1, glow);
  rect(c, x - 8, y, 17, 2, '#522727');
  rect(c, x - 6, y + 2, 12, 1, '#291722');
  rect(c, x, y - 14, 1, 14, '#301a23');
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

const valleyScene: WindowScene = {
  title: '风车湖谷',
  sky,
  distant: mountain,
  near: valley,
  animate(c, t, night) {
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
  },
};

export default valleyScene;
