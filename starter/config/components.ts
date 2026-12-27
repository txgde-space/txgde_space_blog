import type { AdvancedConfig } from '../src/craft/config.ts';

export default {
  tilt: { settings: { defaultOn: true } },
  book: { settings: { float: true, pageInterval: 7 } },
  // map: { name: 'Friends', label: 'Visit my friends' },
  // pot: { offset: [5, 0], label: { day: 'Good morning!', night: 'Good night!' } },
  // lantern: { label: false },
} satisfies AdvancedConfig['components'];
