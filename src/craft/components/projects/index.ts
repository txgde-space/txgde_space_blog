import type { CraftComponent } from '../../component';
import { drawRack, rackHeight, rackLeft, rackTop, drawFrame } from '../../rack';
import { panelRow, tile } from '../../timber';

export default {
  pin: 4,
  label: '项目展示',
  layer: 'rack',
  available: (cfg) => !!(cfg.projects?.items?.length ?? cfg.projects?.github),
  activate({ focus }) {
    focus(panelRow.x + 1.5 * tile, rackTop + rackHeight / 2, 218, 132);
  },
  draw({ c, room, night, hit, sprite }) {
    if (room.projects.length) {
      const left = rackLeft(room.projects.length);
      hit(left, rackTop, Math.min(3, room.projects.length) * tile, rackHeight);
      c.save();
      c.translate(left, rackTop);
      const {
        margin,
        pitch,
        scale: frameScale,
        visible,
      } = drawRack(c, room.projects.length, room.rackPosition, night, (index) => {
        sprite(
          'frame' + index + night,
          tile * 3,
          rackHeight * 3,
          (p) => {
            p.scale(3, 3);
            drawFrame(p, room.projects[index], night);
          },
          0,
          0,
          3,
          room.projects[index].image?.naturalWidth ?? 0,
        );
      });
      const { a, d, e, f } = c.getTransform();
      if (margin)
        room.projectArrows = [-3, 3 * tile - margin - 1].map((x) => ({
          x: e + x * a,
          y: f + 10 * d,
          w: (margin + 4) * a,
          h: 34 * d,
        }));
      room.projectSlots = Array.from({ length: visible }, (_, i) => ({
        x: e + (margin + i * pitch + 3 * frameScale) * a,
        y: f + 49 * (1 - frameScale) * d,
        w: (tile - 6) * frameScale * a,
        h: rackHeight * frameScale * d,
      }));
      c.restore();
    }
  },
} satisfies CraftComponent;
