import type { CraftComponent } from '../../component';
import { envelope, envelopeBounds } from '../../envelope';

export default {
  label: '信封',
  layer: 'desk',
  order: 50,
  fixed: true,
  available: (cfg) => !!cfg.letter,
  draw({ c, night, opening, hit }) {
    if (opening?.source !== 'letter') envelope(c, night);
    const { x, y, w, h } = envelopeBounds;
    hit(x, y, w, h);
  },
  activate({ fly, id, label }) {
    fly(id, 0, label);
  },
} satisfies CraftComponent;
