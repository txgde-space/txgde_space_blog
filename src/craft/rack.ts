import { drawItem } from './icons.ts';
import { panelRow, tile } from './timber.ts';
type Ctx = CanvasRenderingContext2D;
export type Frame = { label: string; icon: string };
export const rackTop = 46;
export const rackHeight = 51;
export const rackLeft = (count: number) => panelRow.x + ((3 - count) * tile) / 2;

// A shallow wooden ledge with inset leather backs, brass pins and individual labels.
export function drawRack(c: Ctx, items: Frame[], night: boolean) {
  const width = items.length * tile;
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const rim = night ? '#a57143' : '#db9a53';
  const glint = night ? '#e5ac59' : '#ffe293';
  box(-3, 49, width + 6, 10, '#1c111ab0');
  box(-3, 48, width + 6, 7, '#2e161c');
  box(-2, 49, width + 4, 4, '#804127');
  box(-2, 49, width + 4, 1, rim);
  for (let x = 6; x < width; x += 24) box(x, 51, 10, 1, '#562826');
  items.forEach(({ label, icon }, i) => {
    c.save();
    c.translate(i * tile + 4, 0);
    box(1, 2, 41, 40, '#16091480');
    box(0, 0, 40, 40, '#2b151b');
    box(1, 1, 38, 38, rim);
    box(2, 2, 36, 2, glint);
    box(2, 35, 35, 3, '#91502b');
    box(4, 4, 32, 32, '#50251e');
    box(5, 6, 30, 29, night ? '#532937' : '#99412a');
    box(6, 7, 28, 27, night ? '#65323c' : '#ac5234');
    for (const x of [2, 36])
      for (const y of [2, 36]) {
        box(x, y, 2, 2, '#54251d');
        box(x, y, 1, 1, glint);
      }
    drawItem(c, icon, 8, 8, 1.5);
    box(-1, 38, 42, 12, '#2e191a');
    box(0, 39, 40, 10, night ? '#512f2b' : '#743720');
    box(0, 39, 40, 1, rim);
    c.fillStyle = '#ffe5a3';
    c.font = 'bold 8px "Noto Sans CJK SC","Microsoft YaHei",sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const chars = Array.from(label);
    c.fillText(chars.length > 8 ? chars.slice(0, 7).join('') + '…' : label, 20, 44, 37);
    c.restore();
  });
}
