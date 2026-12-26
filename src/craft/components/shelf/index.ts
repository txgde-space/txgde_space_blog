import type { CraftComponent } from '../../component';

import { board, rivet, rect, type Ctx } from '../../pixels';
function shelfBase(c: Ctx) {
  rect(c, 5, 48, 178, 229, '#140d1b77');
  rect(c, 8, 44, 167, 221, '#200f1c');
  for (let j = 0; j < 3; j++) {
    const y = 56 + j * 61;
    for (let i = 0; i < 9; i++) board(c, 22 + i * 16, y, 16, 53, 2, i + j, true);
    const g = c.createLinearGradient(0, y, 0, y + 54);
    g.addColorStop(0, '#12091cee');
    g.addColorStop(0.95, '#1a0a1d80');
    c.fillStyle = g;
    c.fillRect(19, y, 147, 54);
  }
  for (const x of [8, 161]) {
    board(c, x, 50, 14, 211, 3, x, true);
    board(c, x + 3, 54, 8, 198, 4, x + 7, true);
  }
  for (let j = 0; j < 4; j++) {
    const y = 46 + j * 61;
    board(c, 7, y, 169, 10, 4, j);
    rect(c, 7, y + 10, 169, 2, '#1a0e1977');
    for (const x of [13, 166]) rivet(c, x, y + 3);
  }
  board(c, 3, 41, 177, 8, 4, 18);
}
export default {
  pin: 1,
  label: '分类书架',
  layer: 'shelf',
  fixed: true,
  order: 1,
  draw({ hit, sprite }) {
    sprite('case', 205, 276, shelfBase);
    hit(6, 41, 171, 198);
  },
  pinLabel: '藏书架',
  activate({ fly, id, label }) {
    fly(id, 0, label);
  },
} satisfies CraftComponent;
