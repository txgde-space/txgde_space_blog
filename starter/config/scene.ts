import type { AdvancedConfig } from '../src/craft/config.ts';

export default {
  window: 'random',
  lighting: 'auto',
  parallax: true,
  mobileLandscape: true,
  loading: true,
  // pins: ['shelf', 'map', 'book', 'projects'],
  // toolbar: ['lamp', 'full', 'language', 'tilt'],
} satisfies AdvancedConfig['scene'];
