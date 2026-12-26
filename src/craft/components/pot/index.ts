import { t } from '../../i18n';
import type { CraftComponent } from '../../component';
import { drawPoppy } from '../../windowsill';

export default {
  label: '窗台的小花',
  layer: 'sill',
  order: 10,
  validate(settings) {
    for (const key of ['day', 'night']) {
      if (settings[key] !== undefined && typeof settings[key] !== 'string')
        throw Error('pot.settings.' + key + ' 需要字符串');
    }
  },
  draw({ sprite, hit }) {
    sprite('flower', 40, 64, drawPoppy, 225, 160);
    hit(223, 160, 44, 64);
  },
  activate({ tell, state, settings }) {
    tell(
      String(
        state.night ? (settings.night ?? t('小花睡着了。')) : (settings.day ?? t('小花正在晒太阳。')),
      ),
    );
  },
} satisfies CraftComponent;
