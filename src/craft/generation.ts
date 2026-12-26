import { paintPanorama, type SceneryId } from './scenery/index.ts';

type Ctx = CanvasRenderingContext2D;

// Assemble a square of chunks in an irregular wave. The percentage counts
// completed tiles, independent of the network and of remote avatar downloads.
const side = 31;
const chunks = Array.from({ length: side * side }, (_, i) => {
  const x = i % side,
    y = Math.floor(i / side);
  const dx = Math.abs(x - 15),
    dy = Math.abs(y - 15);
  const noise = (Math.imul(i + 83, 2654435761) >>> 16) / 65536;
  const rank = Math.max(dx, dy) + Math.min(dx, dy) * 0.17 + noise * 2 + Math.sin(x * 1.6 + y);
  return { x, y, rank, noise };
}).sort((a, b) => a.rank - b.rank);

export function drawGeneration(c: Ctx, panorama: HTMLCanvasElement, progress: number) {
  const { width: w, height: h } = c.canvas;
  const zoom = Math.max(w / panorama.width, h / panorama.height);
  const pw = panorama.width * zoom,
    ph = panorama.height * zoom;
  c.save();
  c.imageSmoothingEnabled = false;
  c.drawImage(panorama, (w - pw) / 2, (h - ph) / 2, pw, ph);
  const shade = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.hypot(w, h) / 2);
  shade.addColorStop(0, '#100f20a8');
  shade.addColorStop(0.65, '#111020a0');
  shade.addColorStop(1, '#090a16e0');
  c.fillStyle = shade;
  c.fillRect(0, 0, w, h);

  const unit = Math.max(
    1,
    Math.min(
      Math.floor(w / 82),
      Math.floor(h / 74),
      Math.max(4, Math.round(Math.min(w / 106, h / 114))),
    ),
  );
  c.translate(Math.round(w / 2), Math.round(h / 2));
  c.scale(unit, unit);
  const box = (x: number, y: number, width: number, height: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, width, height);
  };
  const label = (text: string, y: number, font: string) => {
    c.font = font;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#100e1c';
    c.fillText(text, 0.45, y + 0.55);
    c.fillStyle = '#fffdf4';
    c.fillText(text, 0, y);
  };
  const count = Math.floor(progress * chunks.length);
  const percent = Math.floor((count * 100) / chunks.length);
  label(
    percent === 100 ? '正在进入书房…' : '正在生成世界…',
    -29,
    'bold 4px "Noto Sans CJK SC","Microsoft YaHei",sans-serif',
  );
  label(percent + '%', -21.5, '6px "Jersey 10",monospace');
  box(-17, -16, 34, 34, '#100e18');
  box(-16, -15, 32, 32, '#635c56');
  // Snap tile edges to whole screen pixels, including at odd zoom levels.
  c.save();
  const shift = unit % 2 ? 0.5 / unit : 0;
  c.translate(shift, shift);
  box(-15.5, -14.5, 31, 31, '#090a0c');
  for (let i = 0; i < Math.min(count + 150, chunks.length); i++) {
    const { x, y, noise } = chunks[i];
    const age = count - i;
    if (age <= 0 && noise < -age / 150) continue;
    const color =
      age > 0
        ? noise > 0.8
          ? '#61c844'
          : '#50b735'
        : age > -31
          ? '#d8ed8d'
          : age > -66
            ? '#f7f6dc'
            : age > -98
              ? '#919698'
              : '#41434f';
    box(x - 15.5, y - 14.5, 1, 1, color);
  }
  // The spawn marker stays fixed while the surrounding chunks fill in.
  box(-1, 0, 2, 2, '#184924');
  box(-0.5, 0.5, 1, 1, '#f0ffb5');
  c.restore();
  box(-37, 24, 74, 4, '#11101a');
  box(-36.5, 24.5, 73, 3, '#807c78');
  box(-36, 25, 72, 2, '#302e33');
  const filled = Math.floor(72 * progress);
  box(-36, 25, filled, 2, '#489524');
  box(-36, 25, filled, 1, '#92e752');
  c.restore();
}

export function prepareWorld(room: HTMLElement, night: boolean, id: SceneryId) {
  const document = room.ownerDocument;
  const cover = document.querySelector<HTMLElement>('#generation');
  const surface = cover?.querySelector('canvas');
  let backdrop: HTMLCanvasElement | undefined;
  let started: number | undefined, completed: number | undefined;
  let fontReady = !document.fonts;
  const ready = () => {
    fontReady = true;
  };
  document.fonts?.load('40px "Jersey 10"').then(ready, ready);

  // Called after drawing the world and positioning its hit areas in the same frame.
  return (now: number, world: HTMLCanvasElement, reduced: boolean) => {
    started ??= now;
    const elapsed = now - started;
    const settled = fontReady || elapsed > 1500;
    if (!surface || !cover || reduced) {
      if (!settled) return false;
    } else {
      if (!backdrop) {
        backdrop = document.createElement('canvas');
        backdrop.width = 336;
        backdrop.height = 189;
        paintPanorama(backdrop.getContext('2d')!, night, id);
        cover.querySelector('span')?.remove();
      }
      if (surface.width !== world.width) surface.width = world.width;
      if (surface.height !== world.height) surface.height = world.height;
      const progress = Math.min(elapsed / 950, settled ? 1 : 0.96);
      drawGeneration(surface.getContext('2d')!, backdrop, progress);
      surface.hidden = false;
      if (progress < 1) return false;
      completed ??= now;
      const fade = (now - completed - 90) / 170;
      if (fade < 0) return false;
      room.removeAttribute('inert');
      if (fade < 1) {
        cover.style.opacity = String(1 - fade);
        return false;
      }
    }
    room.removeAttribute('inert');
    cover?.remove();
    return true;
  };
}
