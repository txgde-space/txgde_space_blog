import type { CraftComponent } from '../../component';
import { drawDeskBook, deskPose } from '../../desk-book';

export default {
  pin: 3,
  label: '最新文章',
  layer: 'desk',
  order: 30,
  fixed: true,
  draw({ c, night, mx, width, height, opening, hit, steady, sprite }) {
    if (steady) {
      // Keep a single high-resolution projection per lighting mode. Never
      // allocate a new texture on every frame of a pan or a page turn.
      c.imageSmoothingEnabled = true;
      sprite(
        'pages' + night,
        624,
        300,
        (p) => {
          p.scale(3, 3);
          drawDeskBook(p, deskPose(width, height, 1, 104, 44), night, mx);
        },
        212,
        226,
        3,
        mx,
      );
    } else if (opening?.source !== 'desk') {
      drawDeskBook(c, deskPose(width, height, 1, 316, 270), night, mx);
    }
    hit(219, 235, 188, 83);
  },
  activate({ fly, id, label }) {
    fly(id, 0, label);
  },
} satisfies CraftComponent;
