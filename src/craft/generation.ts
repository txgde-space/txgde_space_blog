import { paintPanorama, type SceneryId } from './scenery/index.ts';

type Ctx = CanvasRenderingContext2D;

// Assemble a square of chunks in an irregular wave. The percentage counts
// completed tiles, independent of the network and of remote avatar downloads.
// Each chunk moves from stone to light to grass as the front passes it.
const radius = 20;
const side = radius * 2 + 1;
const chunks = Array.from({ length: side * side }, (_, i) => {
  const x = (i % side) - radius,
    y = Math.floor(i / side) - radius;
  const noise = (Math.imul(i + 83, 2654435761) >>> 16) / 65536;
  const distance = Math.max(Math.abs(x), Math.abs(y));
  const rank =
    distance +
    Math.min(Math.abs(x), Math.abs(y)) * 0.12 +
    noise * 2.3 +
    Math.sin(x * 0.46 + y * 0.67) +
    Math.cos(y * 0.51);
  return { x, y, rank, noise };
}).sort((a, b) => a.rank - b.rank);

// Seven rows of five pixels. Keep the percentage crisp before web fonts load.
const glyphs: Record<string, number[]> = {
  0: [14, 17, 19, 21, 25, 17, 14],
  1: [4, 12, 4, 4, 4, 4, 31],
  2: [14, 17, 1, 2, 4, 8, 31],
  3: [30, 1, 1, 14, 1, 1, 30],
  4: [2, 6, 10, 18, 31, 2, 2],
  5: [31, 16, 16, 30, 1, 1, 30],
  6: [6, 8, 16, 30, 17, 17, 14],
  7: [31, 1, 2, 4, 8, 8, 8],
  8: [14, 17, 17, 14, 17, 17, 14],
  9: [14, 17, 17, 15, 1, 2, 12],
  '%': [17, 2, 2, 4, 8, 8, 17],
};

export function drawGeneration(c: Ctx, panorama: HTMLCanvasElement, progress: number) {
  const { width: w, height: h } = c.canvas;
  const zoom = Math.max(w / panorama.width, h / panorama.height) * 1.08;
  const pw = panorama.width * zoom,
    ph = panorama.height * zoom;
  c.save();
  c.imageSmoothingEnabled = false;
  c.drawImage(panorama, (w - pw) * (0.4 + progress * 0.2), (h - ph) / 2, pw, ph);
  const shade = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.hypot(w, h) / 2);
  shade.addColorStop(0, '#100f20a8');
  shade.addColorStop(0.65, '#111020a0');
  shade.addColorStop(1, '#090a16e0');
  c.fillStyle = shade;
  c.fillRect(0, 0, w, h);

  const unit = Math.max(1, Math.floor(Math.min(w / 68, h / 88)));
  const size = side * unit;
  const count = Math.floor(progress * chunks.length);
  const percent = Math.floor((count * 100) / chunks.length);
  const text = percent + '%';
  const pixel = Math.max(1, Math.round(unit * 0.55));
  c.translate(Math.round((w - size) / 2), Math.round((h - size) / 2 + pixel * 5));
  c.fillStyle = '#070909';
  c.fillRect(-unit, -unit, size + 2 * unit, size + 2 * unit);
  const front = chunks[Math.max(0, count - 1)].rank;
  for (const [i, { x, y, rank, noise }] of chunks.entries()) {
    const ahead = rank - front + noise;
    if (i >= count && (ahead > 5 || count === 0)) continue;
    c.fillStyle =
      i < count
        ? '#62d32c'
        : ahead < 1.6
          ? '#b2f573'
          : ahead < 2.8
            ? '#fffdf6'
            : ahead < 3.7
              ? '#a4aba9'
              : '#424c51';
    c.fillRect((x + radius) * unit, (y + radius) * unit, unit, unit);
  }
  c.translate(Math.round((size - (text.length * 6 - 1) * pixel) / 2), -unit * 3 - pixel * 7);
  c.scale(pixel, pixel);
  for (const shadow of [1, 0]) {
    c.fillStyle = shadow ? '#252424' : '#ffffff';
    [...text].forEach((digit, index) => {
      glyphs[digit].forEach((row, y) => {
        for (let x = 0; x < 5; x++) {
          if (row & (16 >> x)) c.fillRect(index * 6 + x + shadow, y + shadow, 1, 1);
        }
      });
    });
  }
  c.restore();
  return percent;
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
      const percent = drawGeneration(surface.getContext('2d')!, backdrop, progress);
      cover.setAttribute('aria-valuenow', String(percent));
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
