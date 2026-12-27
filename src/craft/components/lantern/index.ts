import type { CraftComponent } from '../../component';
import { rect, light, dark, type Ctx } from '../../pixels';
function lantern(c: Ctx, x: number, y: number, lit: boolean) {
  for (let i = -6; i < y - 16; i += 8) {
    rect(c, x - 3, i, 6, 8, dark);
    rect(c, x - 1, i + 1, 2, 5, '#866045');
    rect(c, x - 1, i + 3, 2, 7, '#362128');
  }
  rect(c, x - 6, y - 26, 12, 9, '#261525');
  rect(c, x - 3, y - 24, 6, 5, '#956032');
  rect(c, x - 10, y - 18, 20, 36, dark);
  rect(c, x - 13, y - 15, 26, 31, '#361824');
  rect(c, x - 11, y - 13, 22, 26, '#a94319');
  if (lit) {
    rect(c, x - 9, y - 11, 18, 22, '#ff9b22');
    rect(c, x - 7, y - 10, 14, 19, '#ffdf63');
    rect(c, x - 5, y - 5, 10, 13, '#ffffc1');
    rect(c, x - 2, y - 9, 5, 8, '#fff79c');
  } else {
    rect(c, x - 9, y - 11, 18, 22, '#49343a');
    rect(c, x - 8, y - 10, 16, 19, '#7f6b61');
    rect(c, x - 7, y - 9, 3, 16, '#c1a78a');
    rect(c, x - 4, y + 4, 8, 6, '#533132');
    rect(c, x - 1, y, 2, 4, '#3e2425');
  }
  for (const u of [-12, 9]) rect(c, x + u, y - 11, 3, 23, '#682a18');
  for (const v of [-17, 12]) {
    rect(c, x - 14, y + v, 28, 5, dark);
    rect(c, x - 13, y + v + 1, 26, 2, '#935121');
  }
  if (!lit) return;
  light(c, x, y, 44, '#ff991e7a');
  light(c, x, y, 21, '#ffb934aa');
  rect(c, x - 4, y - 5, 8, 12, '#ffef91');
  rect(c, x - 2, y - 9, 4, 14, '#fff9c7');
}

export default {
  label: '灯笼',
  layer: 'hanging',
  decorative: true,
  draw({ hit, c, night }) {
    lantern(c, 207, 103, night);
    if (night) light(c, 204, 109, 118, '#ffa31e77');
    hit(194, 78, 26, 43);
  },
} satisfies CraftComponent;
