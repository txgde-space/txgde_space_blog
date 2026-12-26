import type { CraftComponent } from '../../component';

export default {
  label: '底部链接',
  decorative: true,
  available: (cfg) => cfg.scene?.hotbar === undefined,
} satisfies CraftComponent;
