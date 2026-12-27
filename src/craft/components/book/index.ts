import type { CraftComponent } from '../../component';
import { deskIdle, drawDeskBook, deskPose } from '../../desk-book';
import { poly } from '../../pixels';

export default {
  pin: 3,
  label: '最新文章',
  layer: 'desk',
  order: 30,
  fixed: true,
  validate({ float, pageInterval }) {
    if (float !== undefined && typeof float !== 'boolean') throw Error('book.settings.float 需要布尔值');
    if (pageInterval !== undefined &&
        (typeof pageInterval !== 'number' || !Number.isFinite(pageInterval) || pageInterval < 0))
      throw Error('book.settings.pageInterval 需要非负秒数');
  },
  draw({ c, night, mx, width, height, opening, hit, steady, sprite, state, settings }) {
    const idle = deskIdle(state.bookTime, settings);
    const travel = opening?.source === 'desk' ? opening.progress : 0;
    if (idle.lift) {
      // Leave the shadow on the wood, softening as the book lifts.
      c.save();
      c.globalAlpha = Math.max(0, 1 - travel * 3) * (1 - idle.lift / 21);
      poly(c, '#200e2399', [242, 262], [390, 262], [416, 321], [316, 332], [216, 321]);
      poly(c, '#160c20a8', [249, 268], [383, 268], [407, 318], [316, 327], [225, 318]);
      c.restore();
    }
    hit(219, 235 - idle.lift, 188, 83);
    if (opening?.source === 'desk') return;
    if (steady && !idle.turn) {
      c.translate(316, 270 - idle.lift);
      c.rotate(idle.roll);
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
        -104,
        -44,
        3,
        mx,
      );
    } else {
      drawDeskBook(c, deskPose(width, height, 1, 316, 270, undefined, idle), night, mx);
    }
  },
  activate({ fly, id, label }) {
    fly(id, 0, label);
  },
} satisfies CraftComponent;
