import type { CraftComponent } from '../../component';
import { rect, dark, gold } from '../../pixels';

export default {
  label: '羽毛笔',
  layer: 'desk',
  decorative: true,
  order: 10,
  draw({ hit, c }) {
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
    hit(410, 212, 50, 72);
  },
} satisfies CraftComponent;
