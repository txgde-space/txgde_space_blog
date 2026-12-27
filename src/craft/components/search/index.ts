import type { CraftComponent } from '../../component';
import { drawMagnifier, lensBounds } from '../../magnifier';

export default {
  label: '搜索文章',
  layer: 'desk',
  order: 20,
  draw({ sprite, night, hit }) {
    const { x, y, w, h } = lensBounds;
    sprite(
      'lens' + night,
      w + 1,
      h + 2,
      (p) => {
        p.translate(-x, -y);
        drawMagnifier(p, night);
      },
      x,
      y,
    );
    hit(x, y, w, h);
  },
  activate({ list, id }) {
    list(id);
  },
} satisfies CraftComponent;
