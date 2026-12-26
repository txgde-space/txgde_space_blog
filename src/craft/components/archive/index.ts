import type { CraftComponent } from '../../component';

import { board, wood, rect, gold, type Ctx } from '../../pixels';
function drawerFront(c: Ctx, seed: number, x: number, y: number) {
  board(c, x, y, 75, 20, 4, seed);
  rect(c, x + 28, y + 5, 19, 8, wood[1]);
  rect(c, x + 30, y + 6, 15, 4, gold[2]);
  rect(c, x + 31, y + 6, 13, 1, gold[4]);
}
export default {
  label: '文章归档',
  layer: 'shelf',
  fixed: true,
  order: 2,
  draw({ hit, c }) {
    board(c, 6, 239, 171, 25, 3, 15);
    for (const x of [13, 94]) drawerFront(c, x, x, 241);

    hit(7, 239, 169, 26);
  },
  pinLabel: '年度归档',
  activate({ fly, id, label }) {
    fly(id, 2, label);
  },
} satisfies CraftComponent;
