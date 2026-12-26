import { light, rect, rng, pixelLine, poly } from '../../pixels.ts';
import { sky, water, type WindowScene } from '../landscape.ts';

const coast: WindowScene = {
  title: '海岬灯塔',
  sky(c, n) {
    sky(
      c,
      n,
      n ? ['#101535', '#182858', '#4d5184', '#947ab2'] : ['#1089d8', '#49c7ee', '#a9eeff', '#ffedbf'],
    );
  },
  distant(c, n) {
    const rand = rng(951);
    for (const [x, y, w] of [
      [184, 102, 82],
      [254, 124, 34],
      [408, 109, 73],
      [453, 91, 54],
    ]) {
      for (let j = 0; j < w; j += 4) {
        const h = Math.round((y + (134 - y) * Math.pow((2 * j) / w - 1, 2) + rand() * 6) / 3) * 3;
        rect(c, x + j, h, 4, 144 - h, n ? '#333660' : '#5495b6');
        rect(c, x + j, h, 4, 4, n ? '#5c598d' : '#85c6bc');
      }
    }
  },
  near(c, n) {
    const rand = rng(978);
    const foam = n ? '#89b7d7' : '#e6ffff';
    water(
      c,
      136,
      n ? ['#142659', '#193670', '#395786', '#b9dcff'] : ['#0966a5', '#0a87bf', '#5dcbd7', '#fffbdb'],
    );
    for (let i = 0; i < 3; i++) {
      const left = i === 0 ? 134 : i === 1 ? 219 : 405;
      const width = i === 0 ? 99 : i === 1 ? 75 : 93;
      for (let x = 0; x < width; x += 4) {
        const base = 181 + i * 13 + Math.floor(rand() * 5);
        const top =
          base - 6 - 4 * Math.floor((i === 1 ? 4 : 8) * Math.sin((x / width) * Math.PI) + rand());
        rect(c, left + x, top, 4, base - top, n ? '#242346' : '#374c67');
        rect(c, left + x, top, 3, Math.floor((base - top) * rand()), n ? '#45446a' : '#7d8491');
        rect(c, left + x, base, 5, 2, foam);
      }
    }
    // Basalt headland with grassy ledges.
    for (let x = 130; x < 345; x += 5) {
      const edge = Math.max(0, x - 298);
      const y = 146 + Math.round((Math.sin(x / 17) * 4 + edge * 0.6 + rand() * 4) / 4) * 4;
      const h = 183 + Math.floor(rand() * 7) - y;
      rect(c, x, y, 5, h, n ? '#222440' : '#573e45');
      rect(c, x, y, 4, Math.round(h * rand()), n ? '#34395c' : '#936151');
      rect(c, x, y, 5, 6, n ? '#165356' : '#4d9449');
      rect(c, x, y, 5, 2, n ? '#4a8277' : '#c2db62');
      rect(c, x, y + h, 6, 2, foam);
    }
    const red = n ? '#982f47' : '#df4334',
      shade = n ? '#303050' : '#693845';
    for (let i = 0; i < 5; i++) {
      const w = 9 + i;
      rect(c, 287 - w, 101 + i * 10, 2 * w, 10, i % 2 ? red : n ? '#9895bb' : '#fff7ce');
      rect(c, 287 - w, 101 + i * 10, 6, 10, i % 2 ? shade : n ? '#525885' : '#e2b690');
      rect(c, 285, 104 + i * 10, 4, 5, n ? '#ffce64' : '#35324a');
    }
    rect(c, 271, 98, 32, 5, shade);
    rect(c, 275, 86, 24, 12, shade);
    rect(c, 278, 87, 18, 11, '#ffdb68');
    for (let i = 0; i < 3; i++) rect(c, 279 + i * 7, 87, 2, 11, shade);
    rect(c, 273, 83, 28, 4, shade);
    rect(c, 276, 80, 22, 5, red);
    rect(c, 281, 77, 12, 4, red);
    rect(c, 286, 74, 2, 4, shade);
    rect(c, 298, 139, 20, 14, n ? '#ac96ac' : '#ffe6ba');
    rect(c, 296, 136, 24, 6, red);
    rect(c, 300, 133, 16, 5, red);
    rect(c, 304, 144, 5, 9, shade);
    rect(c, 311, 144, 4, 4, n ? '#ffdd88' : shade);
    for (let i = 0; i < 15; i++) {
      const x = 350 + Math.floor(rand() * 100),
        y = 202 + Math.floor(rand() * 30);
      rect(c, x, y, 14, 2, foam);
      rect(c, x + 2, y - 3, 11, 5, n ? '#1e2140' : '#344059');
    }
  },
  animate(c, t, n) {
    if (n) {
      const x = 287 + Math.round(204 * Math.cos(t * 0.63));
      poly(c, '#ffe99633', [287, 90], [287, 96], [x, 132], [x, 67]);
      light(c, 287, 92, 37, '#ffc75ccf');
      rect(c, 283, 90, 8, 6, '#fff7bb');
    }
    for (let i = 0; i < 20; i++) {
      const x = 345 + ((i * 31) % 124),
        y = 143 + ((i * 19) % 60);
      rect(c, x, y, 4 + Math.round(4 * Math.sin(t * 2 + i)), 1, n ? '#b5d9fb' : '#fffde0');
    }
    for (let i = 0; i < 4; i++) {
      const x = 330 + Math.round(Math.sin(t * 0.19 + i) * 52) + i * 9,
        y = 96 + i * 6 + Math.round(3 * Math.sin(t + i));
      const dy = Math.round(2 * Math.cos(t * 3 + i));
      for (const sign of [-1, 1]) pixelLine(c, x, y, x + sign * 4, y - dy, 1, n ? '#bdd2fa' : '#263d61');
    }
  },
};

export default coast;
