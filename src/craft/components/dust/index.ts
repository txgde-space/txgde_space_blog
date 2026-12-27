import type { CraftComponent } from '../../component';
import { rng, rect } from '../../pixels';

export default {
  label: '浮尘',
  layer: 'dust',
  decorative: true,
  draw({ c, t, hit }) {
    const rand = rng(10);
    for (let i = 0; i < 45; i++) {
      const x = 40 + rand() * 560 + Math.sin(t * 0.4 + i) * 7,
        y = 260 - ((rand() * 202 + t * (1 + rand() * 4)) % 224);
      c.globalAlpha = 0.15 + (0.5 * (Math.sin(t + i) + 1)) / 2;
      hit(x - 1, y - 1, 3, 3);
      rect(c, x, y, i % 4 === 0 ? 1.6 : 1, i % 4 === 0 ? 1.6 : 1, '#ffe38e');
    }
    c.globalAlpha = 1;
  },
} satisfies CraftComponent;
