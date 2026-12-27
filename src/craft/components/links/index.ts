import type { CraftComponent } from '../../component';

export default {
  label: '底部链接',
  decorative: true,
  available: (config) => !!config.navigation?.length,
} satisfies CraftComponent;
