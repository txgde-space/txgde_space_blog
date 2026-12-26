import { t } from '../../i18n';
import type { CraftComponent } from '../../component';

export default {
  label: '全屏',
  toolbar: 2,
  activate({ tell }) {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen?.().catch(() => tell(t('当前浏览器不支持全屏')));
  },
} satisfies CraftComponent;
