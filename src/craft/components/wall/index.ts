import type { CraftComponent } from '../../component';
import { timberWall } from '../../timber';
export default {
  label: '木墙',
  layer: 'backdrop',
  fixed: true,
  decorative: true,
  draw({ hit, sprite }) {
    sprite(
      'wall',
      1090,
      680,
      (p) => {
        p.translate(320, 160);
        timberWall(p);
      },
      -320,
      -160,
    );
    hit(0, 0, 640, 360);
  },
} satisfies CraftComponent;
