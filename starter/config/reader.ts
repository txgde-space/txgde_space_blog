import type { AdvancedConfig } from '../src/craft/config.ts';

export default {
  // Optional pixel caps. Omit both for viewport sizing.
  // maxWidth: 1500,
  // maxHeight: 1240,
  showProgress: true,
  // fontSize: 17,
  outlineOpen: true,
  drawerWidth: 820,
} satisfies AdvancedConfig['reader'];
