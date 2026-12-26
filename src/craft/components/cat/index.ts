import type { CraftComponent } from '../../component';
import { rect, type Ctx } from '../../pixels';
function cat(c: Ctx, x: number, y: number, t: number, pet: number) {
  const black = '#1b1726',
    light = '#433648',
    mid = '#2e2539';
  rect(c, x - 25, y - 3, 53, 5, '#27122677');
  for (let i = 0; i < 15; i++) {
    const px = x + 9 + Math.round(i * 1.6),
      py = y - 7 + Math.round(Math.sin(i * 0.26 + t * 2) * i * 0.4) - Math.max(0, i - 10) * 2;
    rect(c, px, py, 6, 6, black);
  }
  rect(c, x - 10, y - 28, 30, 26, black);
  rect(c, x - 6, y - 30, 22, 26, mid);
  rect(c, x - 6, y - 20, 9, 17, '#ead6b2');
  rect(c, x - 10, y - 8, 24, 6, black);
  for (const u of [-11, 1]) {
    rect(c, x + u, y - 5, 8, 5, black);
    rect(c, x + u, y - 3, 7, 3, '#ecd7b0');
  }
  const k = y - 30 - Math.round(1.2 * Math.sin(t * 1.5) + pet * 4);
  rect(c, x - 20, k - 15, 31, 24, black);
  rect(c, x - 18, k - 14, 27, 8, mid);
  rect(c, x - 20, k - 15, 31, 2, light);
  for (const dx of [-20, 3]) {
    rect(c, x + dx, k - 22, 8, 10, black);
    rect(c, x + dx + 2, k - 20, 4, 6, '#be7161');
    rect(c, x + dx, k - 23, 8, 2, light);
  }
  for (const dx of [-15, -1]) {
    const blink = t % 4.7 < 0.16 || pet > 0.2;
    rect(c, x + dx, k - 5, 6, blink ? 1 : 5, '#ffe481');
    if (!blink) rect(c, x + dx + 3, k - 5, 2, 4, black);
  }
  rect(c, x - 7, k + 2, 5, 2, '#f88883');
  rect(c, x - 6, k + 4, 2, 2, '#ebbf93');
  for (const dx of [-24, 8]) {
    rect(c, x + dx, k + 2, 8, 1, '#937869');
    rect(c, x + dx, k + 5, 8, 1, '#937869');
  }
  if (pet > 0) {
    const a = x - 6,
      b = k - 30 - Math.round((1 - pet) * 20);
    rect(c, a - 5, b, 10, 4, '#ff5061');
    rect(c, a - 4, b - 2, 3, 2, '#ff7580');
    rect(c, a + 1, b - 2, 3, 2, '#ff7580');
    rect(c, a - 3, b + 4, 6, 2, '#e43b59');
    rect(c, a - 1, b + 6, 2, 2, '#e43b59');
  }
}

export default {
  label: '摸摸猫',
  layer: 'sill',
  order: 30,
  draw({ c, t, state, hit }) {
    cat(c, 388, 222, t, state.pet);
    hit(361, 166, 69, 58);
  },
  activate({ state }) {
    state.pet = 1;
  },
} satisfies CraftComponent;
