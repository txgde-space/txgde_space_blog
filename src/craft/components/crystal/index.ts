import type { CraftComponent } from '../../component';
import { crystal } from '../../decor';
import { light } from '../../pixels';

export default {
  label: '紫水晶',
  layer: 'desk',
  order: 40,
  decorative: true,
  draw({ hit, c, night, has, sprite }) {
    if (has('music')) return;
    if (night) light(c, 117, 284, 46, '#a172ed48');
    sprite(
      'crystal' + night,
      64,
      50,
      (p) => {
        p.translate(-88, -252);
        crystal(p, night);
      },
      88,
      252,
    );
    hit(98, 259, 42, 36);
  },
} satisfies CraftComponent;
