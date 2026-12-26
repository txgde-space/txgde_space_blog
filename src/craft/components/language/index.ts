import type { CraftComponent } from '../../component';

export default {
  label: '切换到英文',
  toolbar: 3,
  toolbarText: 'EN',
  activate({ switchLanguage }) {
    switchLanguage();
  },
} satisfies CraftComponent;
