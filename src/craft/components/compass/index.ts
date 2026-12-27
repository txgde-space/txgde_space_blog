import type { CraftComponent } from '../../component';
import { oval, rect, dark, gold, poly, type Ctx } from '../../pixels';
function dial(c: Ctx) {
  oval(c, 489, 298, 25, 11, '#31172875');
  oval(c, 491, 278, 6, 4, dark);
  oval(c, 491, 278, 4, 2, gold[3]);
  oval(c, 487, 294, 22, 13, dark);
  oval(c, 487, 292, 21, 12, gold[2]);
  oval(c, 487, 290, 21, 12, gold[4]);
  oval(c, 487, 290, 18, 10, '#38282f');
  oval(c, 487, 290, 16, 9, '#184358');
  for (let i = 0; i < 8; i++)
    rect(
      c,
      486 + Math.round(14 * Math.cos((i * Math.PI) / 4)),
      289 + Math.round(7 * Math.sin((i * Math.PI) / 4)),
      2,
      2,
      '#d4ede2',
    );
}
function needle(c: Ctx, t: number) {
  const x = Math.round(9 + Math.sin(t) * 2);
  poly(c, '#fff8dc', [487 - x, 298], [484, 288], [490, 292]);
  poly(c, '#ff6143', [487 + x, 282], [484, 288], [490, 292]);
  rect(c, 486, 289, 3, 3, gold[4]);
}

export default {
  label: '关于我',
  layer: 'desk',
  order: 60,
  validate({ showLinks }) {
    if (showLinks !== undefined && typeof showLinks !== 'boolean')
      throw Error('compass.settings.showLinks 需要布尔值');
  },
  draw({ c, t, hit, sprite }) {
    sprite(
      'dial',
      54,
      38,
      (p) => {
        p.translate(-462, -272);
        dial(p);
      },
      462,
      272,
    );
    needle(c, t);
    hit(464, 276, 47, 32);
  },
} satisfies CraftComponent;
