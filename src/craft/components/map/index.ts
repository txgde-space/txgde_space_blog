import type { CraftComponent } from '../../component';
import { board, rivet, rect, type Ctx } from '../../pixels';
import { wallMap } from '../../opening';
import { configuredSeed } from '../../terrain';
function framedMap(c: Ctx) {
  const { x, y, w, h } = wallMap;
  rect(c, x - 7, y - 3, w + 16, h + 16, '#1b101e88');
  board(c, x - 5, y - 4, w + 10, h + 10, 3, 25);
  rect(c, x, y, w, h, '#733c2a');
  rect(c, x + 2, y + 2, w - 4, h - 4, '#edbd72');
  rect(c, x + 6, y + 6, w - 12, h - 12, '#af8050');
  for (const b of [y - 5, y + h - 3]) {
    board(c, x - 10, b, w + 20, 9, 4, b);
    for (const l of [x - 7, x + w]) rivet(c, l, b + 3);
  }
}

export default {
  pin: 2,
  label: 'Steves & Alexs',
  layer: 'wall',
  fixed: true,
  validate({ seed }) {
    configuredSeed(seed);
  },
  draw({ c, sprite, hit, room }) {
    sprite(
      'chart',
      165,
      162,
      (p) => {
        p.translate(-465, -39);
        framedMap(p);
      },
      465,
      39,
    );
    const { x, y, w, h } = wallMap;
    room.terrain().draw(c, x + 4, y + 4, w - 8, h - 8);
    hit(x - 10, y - 5, w + 20, h + 11);
  },
  activate({ fly, id, label }) {
    fly(id, 0, label);
  },
} satisfies CraftComponent;
