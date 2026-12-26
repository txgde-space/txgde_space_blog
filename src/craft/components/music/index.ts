import { attachPlayer } from '../../player';
import type { CraftComponent } from '../../component';
import { rect, light, gold, wood, dark, oval, poly, pixelLine, type Ctx, type XY } from '../../pixels';
function phonograph(c: Ctx, t: number, playing: boolean) {
  oval(c, 128, 304, 57, 8, '#2913266e');
  for (const x of [89, 151]) rect(c, x, 301, 10, 6, dark);
  rect(c, 83, 279, 85, 24, dark);
  rect(c, 86, 280, 79, 20, wood[3]);
  rect(c, 89, 284, 73, 13, wood[1]);
  for (let j = 0; j < 14; j++) rect(c, 91 + 5 * j, 285, 2, 11, wood[4]);
  for (const x of [86, 156]) {
    rect(c, x, 281, 7, 19, gold[2]);
    rect(c, x + 1, 282, 2, 16, gold[4]);
  }
  rect(c, 83, 299, 85, 2, wood[5]);
  rect(c, 113, 284, 24, 13, dark);
  rect(c, 115, 285, 20, 9, gold[2]);
  rect(c, 116, 286, 18, 6, gold[4]);
  for (let i = 0; i < 3; i++) rect(c, 119 + i * 5, 288, 2, 3, wood[2]);
  poly(c, dark, [80, 278], [102, 258], [166, 258], [170, 278]);
  poly(c, wood[4], [84, 277], [103, 260], [165, 260], [167, 277]);
  rect(c, 80, 277, 90, 6, dark);
  rect(c, 81, 278, 88, 2, gold[3]);
  oval(c, 129, 269, 28, 7, dark);
  oval(c, 129, 268, 27, 7, '#172037');
  oval(c, 129, 268, 21, 6, '#39405c');
  oval(c, 129, 268, 20, 5, '#1d243b');
  const a = playing ? t * 3 : 0.7;
  for (const angle of [a, a + Math.PI]) {
    const dx = Math.cos(angle),
      dy = Math.sin(angle);
    pixelLine(c, 129 + dx * 10, 268 + dy * 3, 129 + dx * 24, 268 + dy * 6, 1, '#7885a7');
  }
  oval(c, 129, 268, 8, 3, '#56b7b6');
  rect(c, 128, 265, 3, 4, gold[5]);
  for (const [size, color] of [
    [6, dark],
    [4, gold[2]],
    [2, gold[4]],
  ] as const) {
    pixelLine(c, 102, 265, 102, 248, size, color);
    pixelLine(c, 102, 248, 91, 241, size, color);
  }
  poly(c, wood[1], [65, 218], [92, 221], [109, 250], [102, 257], [54, 248]);
  poly(c, gold[3], [65, 219], [91, 222], [106, 249], [100, 254], [54, 246]);
  poly(c, gold[4], [78, 222], [91, 223], [105, 248], [98, 242]);
  poly(c, gold[2], [74, 239], [104, 251], [101, 254], [54, 246]);
  const bell: XY[] = [
    [51, 226],
    [60, 218],
    [75, 216],
    [87, 222],
    [93, 234],
    [89, 248],
    [79, 256],
    [64, 256],
    [52, 247],
    [48, 237],
  ];
  const colors = [dark, gold[3], gold[5], gold[2], wood[3], wood[1]];
  [1, 0.93, 0.84, 0.76, 0.63, 0.46].forEach((f, i) =>
    poly(
      c,
      colors[i],
      ...bell.map(([x, y]): XY => [Math.round(74 + (x - 74) * f), Math.round(237 + (y - 237) * f)]),
    ),
  );
  for (const [x, y] of bell)
    pixelLine(c, 75, 238, x + (74 - x) * 0.24, y + (237 - y) * 0.24, 1, '#ec962c9a');
  oval(c, 76, 238, 7, 6, wood[1]);
  oval(c, 77, 239, 5, 4, dark);
  rect(c, 156, 260, 7, 8, dark);
  rect(c, 157, 260, 5, 5, gold[4]);
  const tip = playing ? 144 : 154;
  pixelLine(c, 158, 263, tip, 271, 3, wood[0]);
  pixelLine(c, 158, 262, tip, 270, 2, gold[4]);
  rect(c, tip - 2, 269, 5, 3, gold[5]);
  if (playing) {
    light(c, 124, 289, 22, '#ffde6488');
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.45 + i / 3) % 1;
      const x = Math.round(49 + Math.sin(p * 9 + i) * 12 - 19 * p),
        y = Math.round(228 - p * 55);
      const color = ['#ffe687', '#90f5ef', '#ffa7be'][i];
      c.globalAlpha = Math.min(1, (1 - p) * 4);
      rect(c, x, y, 5, 3, color);
      rect(c, x + 4, y - 8, 2, 10, color);
      rect(c, x + 6, y - 7, 3, 2, color);
    }
    c.globalAlpha = 1;
  }
}

export default {
  label: '播放音乐',
  setup({ panel, options, state }) {
    if (!panel) return;
    return attachPlayer(panel, options.music, (on) => {
      state.playing = on;
      panel.ownerDocument.querySelector('.room')?.classList.toggle('playing', on);
    });
  },
  layer: 'desk',
  order: 40,
  available: (cfg) => !!cfg.music?.api?.trim(),
  draw({ c, t, state, hit }) {
    c.translate(-14, 32);
    phonograph(c, t, state.playing);
    hit(34, 247, 60, 46);
    hit(68, 290, 88, 49);
  },
} satisfies CraftComponent;
