import type { CraftComponent } from '../../component';
import { crystal } from '../../decor';
import { light } from '../../pixels';

export default {
  label: '紫水晶',
  layer: 'desk',
  order: 40,
  decorative: true,
  draw({ c, night, has }) {
    if (has('music')) return;
    if (night) light(c, 117, 284, 46, '#a172ed48');
    crystal(c, night);
  },
} satisfies CraftComponent;
