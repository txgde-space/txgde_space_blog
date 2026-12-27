import type { CraftComponent } from '../../component';
import { light, rect } from '../../pixels';
import { panelRow, tile } from '../../timber';
import { wallLight } from '../../decor';

export default {
  label: '红石灯',
  layer: 'light',
  decorative: true,
  draw({ hit, c, night, has }) {
    const lampX = panelRow.x + tile * (has('notice') ? 2.5 : 1.5);
    const lampY = panelRow.y + tile / 2;
    if (night) {
      light(c, lampX, lampY - 20, 110, '#ff9d2c72');
    }
    rect(c, lampX - tile / 2, lampY - tile / 2, tile, tile, '#28161e');
    rect(c, lampX - tile / 2 + 3, lampY - tile / 2 + 3, tile - 6, tile - 6, '#6b3521');
    c.save();
    c.translate(lampX, lampY);
    c.scale(42 / 36, 42 / 36);
    wallLight(c, 0, 0, night);
    c.restore();
    light(c, lampX, lampY, night ? 59 : 32, night ? '#ffc23599' : '#ffdf7744');

    if (night) light(c, lampX, lampY + 22, 67, '#ffb54452');
    hit(lampX - tile / 2, lampY - tile / 2, tile, tile);
  },
} satisfies CraftComponent;
