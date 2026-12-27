import type { CraftComponent } from '../../component';
import { canopy } from '../../decor';

export default {
  label: '藤蔓',
  layer: 'canopy',
  decorative: true,
  draw({ hit, sprite, night }) {
    sprite(
      'canopy' + night,
      720,
      205,
      (p) => {
        p.translate(30, 70);
        canopy(p, night);
      },
      -30,
      -70,
    );
    hit(182, 0, 284, 37);
  },
} satisfies CraftComponent;
