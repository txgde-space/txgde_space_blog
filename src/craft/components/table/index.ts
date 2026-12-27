import type { CraftComponent } from '../../component';
import { rng, rect, poly, type Ctx } from '../../pixels';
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

export default {
  label: '桌面',
  layer: 'table',
  fixed: true,
  decorative: true,
  draw({ hit, c, night, sprite }) {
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
    hit(164, 239, 312, 118);
  },
} satisfies CraftComponent;
