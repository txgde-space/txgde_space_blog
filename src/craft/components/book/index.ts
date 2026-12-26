import type { CraftComponent } from '../../component';
import { drawDeskBook, deskPose } from '../../desk-book';

export default {
  pin: 3,
  label: '最新文章',
  layer: 'desk',
  order: 30,
  fixed: true,
  draw({ c, night, mx, width, height, opening, hit }) {
    if (opening?.source !== 'desk') drawDeskBook(c, deskPose(width, height, 1, 316, 270), night, mx);
    hit(219, 235, 188, 83);
  },
  activate({ fly, id, label }) {
    fly(id, 0, label);
  },
} satisfies CraftComponent;
