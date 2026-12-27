import type { AdvancedConfig } from '../src/craft/config.ts';

export default {
  tilt: { settings: { defaultOn: true } },
  book: { settings: { float: true, pageInterval: 7 } },
  // Empty picks a new world on page load. Set a number such as 164 to keep it.
  map: { settings: { seed: '' } },
  // pot: { offset: [5, 0], label: { day: 'Good morning!', night: 'Good night!' } },
  // lantern: { label: false },
} satisfies AdvancedConfig['components'];
