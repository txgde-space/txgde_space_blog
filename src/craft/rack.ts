import { drawItem } from './icons.ts';
import { panelRow, tile } from './timber.ts';
type Ctx = CanvasRenderingContext2D;
export type Frame = { shortName?: string; name?: string; icon: string; image?: HTMLImageElement };
export const rackTop = 46;
export const rackHeight = 51;
export const rackLeft = (count: number) => panelRow.x + ((3 - Math.min(count, 3)) * tile) / 2;

export function drawRack(
  c: Ctx,
  count: number,
  position: number,
  night: boolean,
  paint: (index: number) => void,
) {
  const visible = Math.min(3, count);
  const width = visible * tile;
  const scrollable = count > visible;
  const margin = scrollable ? 12 : 0;
  const pitch = (width - margin * 2) / visible;
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const rim = night ? '#a57143' : '#db9a53';
  box(-3, 49, width + 6, 10, '#1c111ab0');
  box(-3, 48, width + 6, 7, '#2e161c');
  box(-2, 49, width + 4, 4, '#804127');
  box(-2, 49, width + 4, 1, rim);
  for (let x = 6; x < width; x += 24) box(x, 51, 10, 1, '#562826');
  if (scrollable) {
    for (const x of [0, width - 12]) {
      box(x, 16, 12, 22, '#30191d');
      box(x + 1, 17, 10, 19, rim);
      box(x + 2, 19, 8, 16, night ? '#40212a' : '#713523');
      for (let i = 0; i < 3; i++) box(x + 3 + (x ? 2 - i : i) * 2, 26 - i * 2, 2, 2 + i * 4, '#ffe596');
    }
  }
  c.save();
  c.beginPath();
  c.rect(margin, 0, width - margin * 2, rackHeight);
  c.clip();
  const base = Math.floor(position);
  const offset = position - base;
  const scale = pitch / tile;
  for (let j = 0; j < visible + (offset ? 1 : 0); j++) {
    c.save();
    c.translate(margin + (j - offset) * pitch, 49 * (1 - scale));
    c.scale(scale, scale);
    paint((base + j + count) % count);
    c.restore();
  }
  c.restore();
  return { margin, pitch, scale, visible };
}

// The scene caches each picture separately so a slide only moves existing pixels.
export function drawFrame(c: Ctx, { name, shortName, icon, image }: Frame, night: boolean) {
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const rim = night ? '#a57143' : '#db9a53';
  const glint = night ? '#e5ac59' : '#ffe293';
  c.save();
  c.translate(4, 0);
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
  if (image?.complete && image.naturalWidth) {
    const scale = 24 / Math.max(image.naturalWidth, image.naturalHeight);
    const w = image.naturalWidth * scale, h = image.naturalHeight * scale;
    c.drawImage(image, 20 - w / 2, 20 - h / 2, w, h);
  } else drawItem(c, icon, 8, 8, 1.5);
  box(-1, 38, 42, 12, '#2e191a');
  box(0, 39, 40, 10, night ? '#512f2b' : '#743720');
  box(0, 39, 40, 1, rim);
  c.fillStyle = '#ffe5a3';
  c.font = 'bold 8px "Noto Sans CJK SC","Microsoft YaHei",sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const label = shortName ?? name ?? '';
  const chars = Array.from(label);
  c.fillText(chars.length > 8 ? chars.slice(0, 7).join('') + '…' : label, 20, 44, 37);
  c.restore();
}
