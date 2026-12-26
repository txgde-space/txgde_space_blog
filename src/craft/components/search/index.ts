import type { CraftComponent } from '../../component';
import { drawMagnifier, lensBounds } from '../../magnifier';

export default {
  label: '搜索文章',
  layer: 'desk',
  order: 20,
  draw({ c, night, hit }) {
    drawMagnifier(c, night);
    const { x, y, w, h } = lensBounds;
    hit(x, y, w, h);
  },
  activate({ list, id }) {
    list(id);
  },
} satisfies CraftComponent;
