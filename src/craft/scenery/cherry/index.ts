import { light, rect, rng, type Ctx } from '../../pixels.ts';
import { sky, water, type WindowScene } from '../landscape.ts';

function blossom(c: Ctx, x: number, y: number, scale: number, night: boolean) {
  const rand = rng(x * y);
  const p = night
    ? ['#502e59', '#7c4677', '#af6098', '#e195bc']
    : ['#a23f67', '#db6387', '#ff9eb4', '#ffdbdb'];
  const block = (u: number, v: number, w: number, h: number, color: string) =>
    rect(c, x + u * scale, y + v * scale, w * scale, h * scale, color);
  const bark = night ? '#321f3d' : '#633340';
  block(-1, -13, 3, 14, bark);
  block(1, -9, 1, 9, night ? '#553051' : '#96535c');
  for (const [dx, dy] of [
    [-7, -13],
    [7, -14],
    [-2, -18],
    [3, -17],
  ]) {
    block(Math.min(0, dx), dy + 3, Math.abs(dx) + 1, 2, bark);
    block(dx, dy, 2, 4, bark);
    for (let i = 0; i < 10; i++) {
      const a = dx - 6 + Math.floor(rand() * 4),
        b = dy - 4 + Math.floor(rand() * 5);
      block(a, b, 9, 4, p[0]);
      block(a, b - 1, 9, 3, p[1]);
      block(a + 2, b - 2, 7, 2, p[2]);
      block(a + 5, b - 2, 3, 1, p[3]);
    }
    for (let i = 0; i < 10; i++) {
      const a = dx - 6 + Math.floor(rand() * 12);
      block(a, dy - 6 + Math.floor(rand() * 10), 1, 1, p[i % 4]);
      if (i % 4 === 0) block(a, dy + 2, 1, 2 + Math.floor(rand() * 3), p[1]);
    }
  }
}

const cherry: WindowScene = {
  title: '樱花溪谷',
  sky(c, n) {
    sky(
      c,
      n,
      n ? ['#18123f', '#533977', '#a0588d', '#f59a96'] : ['#85bbeb', '#ffc8ce', '#ffdbb0', '#ffe7b5'],
    );
  },
  distant(c, n) {
    const rand = rng(344);
    const hills = n ? ['#6a4672', '#523d68', '#3b335e'] : ['#d793a2', '#ad7895', '#78688f'];
    hills.forEach((color, i) => {
      for (let x = 110; x < 530; x += 4) {
        const y =
          4 *
          Math.round((117 + i * 15 + Math.sin(x / 35 + i) * 15 + Math.sin(x / 13) * 4 + rand() * 4) / 4);
        rect(c, x, y, 4, 193 - y, color);
      }
    });
    // Three tiled roofs with upturned corners, catching the light on the ridge.
    const wood = n ? '#653346' : '#ae4842',
      tile = n ? '#291f40' : '#473650';
    rect(c, 296, 82, 2, 30, tile);
    for (let i = 0; i < 4; i++) rect(c, 295, 85 + i * 4, 4, 2, '#f5b15e');
    for (let i = 0; i < 3; i++) {
      const y = 101 + i * 17,
        w = 16 + i * 4;
      rect(c, 297 - w + 6, y + 4, w * 2 - 12, 16, wood);
      for (let x = 297 - w + 9; x < 297 + w - 7; x += 6)
        rect(c, x, y + 9, 4, 6, n ? '#ffd57e' : '#ffd2ac');
      for (let j = 0; j < 5; j++) {
        const half = 4 + Math.floor(((w - 4) * j) / 4);
        rect(c, 297 - half, y - 5 + j * 2, half * 2, 3, tile);
        rect(c, 297, y - 5 + j * 2, half, 1, n ? '#714265' : '#947092');
      }
      rect(c, 296 - w, y + 5, 2 * w + 2, 2, wood);
      for (const side of [-1, 1]) rect(c, 295 + side * w, y + 1, 4, 4, tile);
    }
  },
  near(c, n) {
    water(
      c,
      156,
      n ? ['#343360', '#534478', '#825489', '#f8b5c7'] : ['#4e91aa', '#80c0c1', '#ffc1c4', '#fff4d8'],
    );
    const rand = rng(747);
    for (let x = 115; x < 520; x += 5) {
      const y = 149 + Math.round(Math.sin(x / 17) * 3 + rand() * 4);
      rect(c, x, y, 5, 10, n ? '#322a48' : '#875568');
      rect(c, x, y, 5, 4, n ? '#6b4268' : '#f19caa');
    }
    for (let i = 0; i < 16; i++) blossom(c, 130 + i * 25, 154 + Math.round(rand() * 5), 1, n);
    for (const side of [-1, 1]) {
      for (let x = 0; x < 168; x += 4) {
        const y = 173 - Math.round((x * 0.12 + rand() * 4) / 3) * 3;
        rect(c, 320 + side * (60 + x), y - 8, 4, 110, n ? '#29243e' : '#623d55');
        rect(c, 320 + side * (60 + x), y - 10, 4, 6, n ? '#663962' : '#bf6581');
        rect(c, 320 + side * (60 + x), y - 11, 4, 3, n ? '#9c547e' : '#ffb4be');
      }
      for (const [dx, y, s] of [
        [114, 172, 3],
        [91, 180, 2],
        [136, 211, 5],
        [170, 221, 3],
      ])
        blossom(c, 320 + side * dx, y, s, n);
    }
    // Arched footbridge, including the inverted reflection.
    for (let x = -72; x <= 72; x += 3) {
      const y = 151 + Math.floor((x * x) / 650) * 2;
      rect(c, 320 + x, y, 3, 7, '#632c3f');
      rect(c, 320 + x, y, 3, 3, '#e35739');
      rect(c, 320 + x, y - 6, 3, 2, '#cc3a32');
      rect(c, 320 + x, 345 - y, 3, 3, '#e965674d');
      if (x % 12 === 0) {
        rect(c, 320 + x, y - 9, 2, 11, '#892237');
        rect(c, 320 + x, y - 10, 2, 2, '#ffbd60');
      }
      if (Math.abs(x) === 48) rect(c, 320 + x, y + 4, 5, 18, '#602438');
      if (Math.abs(x) === 36) {
        rect(c, 320 + x, y - 18, 2, 18, '#713340');
        rect(c, 319 + x, y - 18, 5, 7, '#f75739');
        rect(c, 320 + x, y - 17, 3, 5, '#ffe591');
        if (n) light(c, 321 + x, y - 15, 16, '#ffa642b0');
      }
    }
  },
  animate(c, t, n) {
    for (let i = 0; i < 42; i++) {
      const x = Math.floor(147 + ((i * 73 + t * 9) % 340) + Math.sin(i + t) * 6);
      const y = Math.floor(57 + ((i * 59 + t * (7 + (i % 4))) % 180));
      rect(c, x, y, 2 + (i % 2), 1 + (i % 3 === 0 ? 1 : 0), n ? '#ffc4e7' : '#fff0ed');
      rect(c, x + 1, y + 1, 2, 1, '#e879a2');
    }
  },
};

export default cherry;
