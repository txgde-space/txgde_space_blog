import type { CraftComponent } from '../../component';
import { rect } from '../../pixels';
import { clockSize, drawClock } from '../../clock';
import { localMinute } from '../../time';

export default {
  label: '阅读足迹',
  layer: 'sill',
  order: 20,
  draw({ c, sprite, hit }) {
    const minute = localMinute(new Date());
    const scale = 1.25,
      w = clockSize.w * scale,
      h = clockSize.h * scale;
    const left = 274,
      top = 224 - h;
    rect(c, left + 5, 221, w - 8, 3, '#210f2470');
    sprite('face', clockSize.w, clockSize.h, (p) => drawClock(p, minute), left, top, 1 / scale, minute);
    hit(left - 1, top, w + 2, h);
  },
  activate({ list, id }) {
    list(id);
  },
} satisfies CraftComponent;
