import type { AdvancedConfig } from '../src/craft/config.ts';

export default {
  // [x, y] offsets in the 640 × 360 room
  shelf: [0, 0],
  table: [0, 0],
  book: [0, 0],
  map: [0, 0],
  letter: [0, 0],
} satisfies AdvancedConfig['layout'];
