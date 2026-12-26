import { light, rect, rng, type Ctx } from '../../pixels.ts';
import { mountain, sky, type WindowScene } from '../landscape.ts';

function fir(c: Ctx, x: number, y: number, h: number, n: boolean) {
  const u = Math.max(1, Math.round(h / 18));
  rect(c, x - u, y - h, u * 2, h, n ? '#201b38' : '#553e49');
  for (let i = 4; i >= 0; i--) {
    const w = (i + 2) * u;
    const b = y - h + i * 3 * u;
    rect(c, x - w, b, w * 2, u * 3, n ? '#13233f' : '#17415a');
    rect(c, x - w, b, w * 2, u * 2, n ? '#285268' : '#3b777b');
    rect(c, x - w + u, b - u, (w - u) * 2, u * 2, n ? '#7692bc' : '#c2e4f2');
    rect(c, x, b - u, w - u, u, n ? '#badcec' : '#fffdfa');
    rect(c, x + w - u, b, u, u, n ? '#84b3cb' : '#f1fbfb');
  }
}

function cabin(c: Ctx, x: number, y: number, n: boolean) {
  const shade = n ? '#2b1c38' : '#673b38',
    beam = n ? '#7a4041' : '#ae5941';
  // Log walls, a steep gable and the long roof plane on its right.
  rect(c, x - 25, y - 24, 68, 25, shade);
  for (let k = 0; k < 6; k++) {
    rect(c, x - 25, y - 23 + k * 4, 46, 3, beam);
    rect(c, x + 22, y - 23 + k * 4, 21, 3, n ? '#58313e' : '#864333');
    rect(c, x - 26, y - 22 + k * 4, 3, 2, '#d59563');
  }
  for (let i = 0; i <= 9; i++) {
    const w = i * 3;
    rect(c, x - w, y - 51 + i * 3, 2 * w + 2, 4, shade);
    rect(c, x - w + 3, y - 50 + i * 3, Math.max(0, 2 * w - 5), 3, beam);
    rect(c, x + w, y - 53 + i * 3, 25, 6, n ? '#5d76a1' : '#b1d7f4');
    rect(c, x + w + 5, y - 53 + i * 3, 17, 2, n ? '#a1c7ec' : '#faffff');
    rect(c, x - w - 4, y - 52 + i * 3, 6, 6, shade);
    rect(c, x - w - 4, y - 54 + i * 3, 6, 4, n ? '#bfdbff' : '#ffffff');
    rect(c, x + w - 2, y - 51 + i * 3, 5, 6, shade);
    rect(c, x + w - 2, y - 54 + i * 3, 5, 4, n ? '#c4eaff' : '#ffffff');
  }
  rect(c, x + 28, y - 59, 8, 20, shade);
  rect(c, x + 29, y - 59, 4, 18, beam);
  rect(c, x + 26, y - 60, 12, 4, shade);
  rect(c, x + 26, y - 62, 12, 3, '#cce8ff');
  rect(c, x - 5, y - 18, 10, 19, shade);
  rect(c, x - 3, y - 16, 6, 16, '#61343a');
  rect(c, x + 1, y - 9, 2, 2, '#ffc85c');
  for (const [u, v] of [
    [-15, -12],
    [12, -12],
    [31, -12],
    [0, -31],
  ]) {
    rect(c, x + u - 6, y + v - 6, 12, 12, shade);
    rect(c, x + u - 4, y + v - 4, 8, 8, '#ffad45');
    rect(c, x + u - 4, y + v - 2, 8, 5, '#fff19e');
    rect(c, x + u - 1, y + v - 4, 2, 8, shade);
    rect(c, x + u - 4, y + v, 8, 1, shade);
    rect(c, x + u - 6, y + v + 6, 12, 2, '#cce5fa');
    light(c, x + u, y + v, n ? 23 : 11, n ? '#ff95268f' : '#ffbb465e');
  }
}

const snow: WindowScene = {
  title: '雪松木屋',
  sky(c, n) {
    sky(
      c,
      n,
      n ? ['#0e193f', '#193962', '#3e7994', '#bdc7e9'] : ['#327fcc', '#87d4fb', '#d2f6fc', '#f3faff'],
    );
    if (!n) return;
    for (let x = 125; x < 518; x += 2) {
      const y = Math.round(69 + 16 * Math.sin(x / 37) + 5 * Math.cos(x / 12));
      const g = c.createLinearGradient(0, y - 45, 0, y + 11);
      g.addColorStop(0, '#aa64ff00');
      g.addColorStop(0.55, '#5cd0f766');
      g.addColorStop(0.78, x % 6 ? '#57ffcaad' : '#86ffd4c9');
      g.addColorStop(1, '#62ffc300');
      c.fillStyle = g;
      c.fillRect(x, y - 45, 2, 56);
    }
  },
  distant(c, n) {
    mountain(c, n);
    const rand = rng(812);
    for (let i = 0; i < 80; i++) fir(c, 115 + i * 5, 162, 16 + Math.floor(rand() * 20), n);
  },
  near(c, n) {
    const rand = rng(347);
    const p = n
      ? ['#45537d', '#5f75a1', '#90a3c6', '#b3d4ee']
      : ['#8eb9dd', '#afdaef', '#d6f0ff', '#fffefc'];
    rect(c, 110, 157, 420, 110, p[0]);
    for (let j = 0; j < 3; j++)
      for (let x = 110; x < 530; x += 4) {
        const y = 154 + j * 16 + 2 * Math.round(4 * Math.sin(x / 31 + j * 2) + rand());
        rect(c, x, y, 4, 264 - y, p[j]);
        rect(c, x, y, 4, 5, p[j + 1]);
      }
    for (const side of [-1, 1])
      for (let i = 0; i < 10; i++)
        fir(
          c,
          321 + side * (55 + 11 * i),
          175 + Math.floor(rand() * 10),
          35 + Math.floor(rand() * 43),
          n,
        );
    for (let i = 0; i < 21; i++) {
      const x = 305 + Math.round(Math.sin(i / 4) * 13);
      rect(c, x - i, 178 + i * 3, 10 + 2 * i, 3, p[1]);
      rect(c, x - 4, 178 + i * 3, 4, 2, p[0]);
    }
    cabin(c, 305, 178, n);
    for (let i = 0; i < 70; i++)
      rect(c, 156 + Math.floor(rand() * 330), 181 + Math.floor(rand() * 53), 3, 1, p[3]);
    for (const side of [-1, 1]) {
      for (const [x, h] of [
        [79, 68],
        [143, 124],
        [111, 94],
        [166, 88],
      ])
        fir(c, 320 + side * x, 216, h, n);
    }
    for (let i = 0; i < 5; i++) {
      rect(c, 351 + i * 10, 185 + i * 3, 4, 16, '#542f36');
      rect(c, 351 + i * 10, 184 + i * 3, 5, 3, p[3]);
      rect(c, 351 + i * 10, 190 + i * 3, 12, 3, '#784739');
    }
  },
  animate(c, t, n) {
    for (let i = 0; i < 6; i++) {
      const u = (i / 6 + t * 0.17) % 1,
        w = 4 + Math.floor(u * 8);
      rect(
        c,
        335 + Math.round(u * u * 24),
        113 - Math.floor(u * 37),
        w,
        w,
        n ? '#d5e4ff61' : '#fff4e4bb',
      );
    }
    for (let i = 0; i < 98; i++) {
      const x = 138 + ((i * 79) % 370) + Math.round(Math.sin(t + i) * 6);
      const y = 12 + Math.floor((i * 53 + t * (10 + (i % 8))) % 240);
      rect(c, x, y, 1 + (i % 2), 1 + (i % 2), i % 3 ? '#ffffff' : '#d5eeff9d');
    }
  },
};

export default snow;
