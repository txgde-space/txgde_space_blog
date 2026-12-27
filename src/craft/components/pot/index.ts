import type { CraftComponent } from '../../component';
import { drawPoppy } from '../../windowsill';

export default {
  label: '窗台的小花',
  hint: { day: '小花正在晒太阳。', night: '小花睡着了。' },
  layer: 'sill',
  order: 10,
  draw({ sprite, hit }) {
    sprite('flower', 40, 64, drawPoppy, 225, 160);
    hit(223, 160, 44, 64);
  },
  activate({ tell, hint }) {
    if (hint) tell(hint);
  },
} satisfies CraftComponent;
