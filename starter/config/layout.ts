import type { AdvancedConfig } from '../src/craft/config.ts';

export default {
  // [x, y] offsets in the 640 × 360 scene
  shelf: [0, 0],
  table: [0, 0],
  book: [0, 0],
  rightWall: [0, 6], // projects, map, notice and wall light
  map: [0, 0], // relative to rightWall
  letter: [0, 0],
} satisfies AdvancedConfig['layout'];
