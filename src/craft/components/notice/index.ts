import type { CraftComponent } from '../../component';
import { noticeSign, panelRow, tile } from '../../timber';
import { uptime } from '../../time';

export default {
  label: '站点信息',
  layer: 'wall',
  available: (cfg) => !!cfg.siteInfo,
  draw({ c, state, night, hit }) {
    const days = state.started === undefined ? undefined : uptime(state.started, Date.now()).days;
    noticeSign(c, days, night);
    hit(panelRow.x, panelRow.y, tile * 2, tile);
  },
} satisfies CraftComponent;
