import type { CraftComponent } from '../../component';
import { locales } from '../../i18n';

export default {
  available: (config) => (config.i18n?.languages ?? locales).length > 1,
  label: '切换语言',
  toolbar: 3,
  toolbarText: 'EN',
  activate({ switchLanguage }) {
    switchLanguage();
  },
} satisfies CraftComponent;
