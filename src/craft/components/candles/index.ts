import type { CraftComponent } from '../../component';
import { rect, light, wood } from '../../pixels';

export default {
  label: '蜡烛',
  layer: 'desk',
  decorative: true,
  order: 11,
  draw({ hit, c, t, night: lit }) {
    if (lit) light(c, 221, 274, 129, '#ffb44b66');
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
    hit(177, 239, 41, 63);
  },
} satisfies CraftComponent;
