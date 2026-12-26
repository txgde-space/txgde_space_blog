import type { CraftComponent } from '../../component';
import { timberWall } from '../../timber';
export default {
  label: '木墙',
  layer: 'backdrop',
  fixed: true,
  decorative: true,
  draw({ sprite }) {
    sprite(
      'wall',
      900,
      500,
      (p) => {
        p.translate(130, 65);
        timberWall(p);
      },
      -130,
      -65,
    );
  },
} satisfies CraftComponent;
