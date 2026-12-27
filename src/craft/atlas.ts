import { createWorld, type Village } from './terrain.ts';
type Factory = (w: number, h: number) => HTMLCanvasElement;
type Point = [number, number];
type Context = CanvasRenderingContext2D;
export type MapView = { x: number; y: number; zoom: number };
export const wholeMap = { x: 0.5, y: 0.5, zoom: 1 };
export function fitMap(points: Point[], vertical: boolean): MapView {
  // Reserve space above each village for its flag and below for text and map controls.
  let zoom = 1.65;
  for (const [x, y] of points) {
    zoom = Math.min(
      zoom,
      (vertical ? 0.28 : 0.286) / Math.abs(x - 0.5),
      (vertical ? 0.241 : 0.215) / Math.abs(y - 0.5),
    );
  }
  return { ...wholeMap, zoom: Math.max(1, zoom) };
}

// Keep the ground under the midpoint still as two fingers move apart or pan together.
export function changeView(view: MapView, factor: number, from: Point, to: Point): MapView {
  const zoom = Math.max(1, Math.min(6, view.zoom * factor));
  // World coordinates are unbounded. Zoom limits only control resolution.
  const axis = (center: number, i: number) =>
    center + (from[i] - 0.5) / view.zoom - (to[i] - 0.5) / zoom;
  return { x: axis(view.x, 0), y: axis(view.y, 1), zoom };
}

const pal = [
  ['#25428c', '#315eac', '#437ec8', '#5a9bd9', '#73b7df'],
  ['#c2ac70', '#d3bf82', '#e3cf92', '#f6e1a9', '#fff1c6'],
  ['#618638', '#799e39', '#90b441', '#a5c54c', '#b6d765'],
  ['#204922', '#2c5926', '#386f2c', '#478332', '#57983e'],
  ['#bc904f', '#d5b169', '#e6c880', '#f6db93', '#ffe8ac'],
  ['#994f32', '#ab6035', '#be7946', '#d88d56', '#e9a365'],
  ['#5b605b', '#747975', '#919590', '#acb1a5', '#c5c9bc'],
  ['#a7bccb', '#bbcfdb', '#dbe6ee', '#eff6f8', '#ffffff'],
  ['#163e37', '#224f3f', '#2d634e', '#3c7760', '#548b71'],
].map((row) => row.map((c) => parseInt(c.slice(1), 16)));
const clamp = (a: number, b: number, c: number) => Math.max(b, Math.min(c, a));

export function createAtlas(make: Factory, urls: string[], seed: number) {
  const { settle, hash, field, sample } = createWorld(seed);
  const towns = settle(urls);
  const home = towns[0];
  const size = 64,
    tiles = new Map<string, HTMLCanvasElement>();
  const roads = towns.slice(1).map(roadsTo);
  let width = 0,
    height = 0,
    aspect = 0,
    points: Point[] = [];
  // Use the same projection for the HTML flags and painted houses. Resizing
  // changes the view onto the world, never the underlying settlements.
  function project(screen: { width: number; height: number; vertical: boolean }) {
    const next = screen.width / screen.height;
    if (aspect === next) return;
    aspect = next;
    height = Math.max(212, 360 / aspect);
    for (const t of towns)
      height = Math.max(
        height,
        Math.abs(t.x - home.x) / (aspect * (screen.vertical ? 0.22 : 0.23)),
        Math.abs(t.y - home.y) / 0.165,
      );
    width = height * aspect;
    points = towns.slice(1).map((t) => [0.5 + (t.x - home.x) / width, 0.5 + (t.y - home.y) / height]);
    windowImage = wall = undefined;
  }
  function roadsTo(t: Village) {
    const a = towns[0],
      dx = t.x - a.x,
      dy = t.y - a.y,
      len = Math.ceil(Math.hypot(dx, dy)),
      line: Village[] = [];
    for (let i = 0; i <= len; i++) {
      const f = i / len,
        x = Math.round(a.x + dx * f),
        y = Math.round(a.y + dy * f + Math.sin(f * 2 * Math.PI) * 4);
      if (!line.length || line.at(-1)!.x !== x || line.at(-1)!.y !== y)
        line.push({ x, y, id: sample(x, y).id });
    }
    return line;
  }
  function tile(cx: number, cy: number, step: number) {
    const key = step + ':' + cx + ',' + cy;
    let img = tiles.get(key);
    if (img) {
      tiles.delete(key);
      tiles.set(key, img);
      return img;
    }
    img = make(size, size);
    const p = img.getContext('2d')!,
      out = p.createImageData(size, size);
    // North halo for lighting. A cell on an edge uses the same neighbours as an interior cell.
    const north = new Float32Array(size);
    for (let j = -1; j < size; j++)
      for (let i = 0; i < size; i++) {
        const x = (cx * size + i) * step,
          y = (cy * size + j) * step,
          { h, id } = sample(x, y);
        const tree = id === 3 || id === 8;
        const d = field(x, y, 3, 55),
          g = hash(x, y, 32);
        const top = Math.round(h * 59 + (tree ? 5 * d : id === 6 ? 2 * d : d));
        let k = clamp(2 + Math.sign(top - north[i]) + (g < 0.09 ? -1 : g > 0.92 ? 1 : 0), 0, 4);
        if (id === 0) k = clamp(Math.floor(4.5 + h * 42 + d * 0.5), 0, 4);
        if (id === 4 || id === 5)
          k = clamp(Math.floor(1.4 + field(x, y, 9, 47) * 1.6) + Math.sign(top - north[i]), 0, 4);
        north[i] = top;
        if (j < 0) continue;
        const a = (j * size + i) * 4,
          color = pal[id][k];
        out.data[a] = color >> 16;
        out.data[a + 1] = (color >> 8) & 255;
        out.data[a + 2] = color & 255;
        out.data[a + 3] = 255;
      }
    p.putImageData(out, 0, 0);
    p.save();
    p.setTransform(1 / step, 0, 0, 1 / step, -cx * size, -cy * size);
    drawLandmarks(p, cx * size * step, cy * size * step, size * step);
    p.restore();
    tiles.set(key, img);
    if (tiles.size > 192) tiles.delete(tiles.keys().next().value!);
    return img;
  }

  function drawLandmarks(ctx: Context, x0: number, y0: number, span: number) {
    function visible(x: number, y: number, pad: number) {
      return x >= x0 - pad && x < x0 + span + pad && y >= y0 - pad && y < y0 + span + pad;
    }
    function box(x: number, y: number, w: number, h: number, color: string) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    }
    function drawTown({ x, y, id }: Village, i: number) {
      const arid = id === 4 || id === 5,
        ice = id === 7,
        cold = ice || id === 8 || id === 6;
      const wall = arid ? '#a4622e' : cold ? '#493d38' : '#653515';
      const roof = arid ? '#ffdf9b' : ice ? '#d6edf8' : cold ? '#4b666a' : i ? '#bf572a' : '#b93229';
      const ridge = arid ? '#fff2c8' : ice ? '#ffffff' : cold ? '#80a2a3' : '#ff9b4f';
      function house(a: number, b: number) {
        box(a - 1, b, 9, 7, wall);
        box(a, b, 7, 6, roof);
        if (arid) {
          box(a + 1, b + 1, 5, 4, '#e2a75b');
          box(a + 2, b + 2, 3, 2, '#d79342');
          box(a, b, 7, 1, ridge);
        } else {
          box(a, b + 2, 7, 1, ridge);
          box(a, b + 4, 7, 2, ice ? '#93b1c3' : cold ? '#334955' : '#923825');
        }
        box(a + 5, b, 1, 2, wall);
        box(a + 2, b + 6, 2, 1, '#ffda6f');
      }
      box(x - 10, y - 1, 21, 3, arid ? '#cd9457' : cold ? '#afa28c' : '#d8ae62');
      box(x - 1, y - 7, 3, 14, arid ? '#cd9457' : cold ? '#afa28c' : '#d8ae62');
      house(x - 10, y - 8);
      house(x + 4, y - 8);
      house(x + 4, y + 2);
      if (arid) {
        box(x - 10, y + 3, 7, 5, '#a6572e');
        box(x - 9, y + 4, 5, 3, '#efb368');
        box(x - 8, y + 5, 3, 1, '#fbde99');
      } else if (cold) house(x - 10, y + 2);
      else {
        box(x - 11, y + 3, 8, 5, wall);
        for (let n = 0; n < 3; n++) box(x - 10, y + 4 + n, 6, 1, n === 1 ? '#5089b0' : '#efbd48');
      }
      box(x - 2, y - 2, 5, 5, '#543825');
      box(x - 1, y - 1, 3, 3, '#fff4b7');
      box(x, y, 1, 1, '#d0391e');
    }
    for (const line of roads) {
      for (const { x, y, id } of line)
        if (visible(x, y, 2))
          box(x - 1, y - 1, 3, 3, id === 0 ? '#583716' : id === 7 ? '#90887b' : '#ae793f');
      line.forEach(({ x, y, id }, i) => {
        if (!visible(x, y, 2)) return;
        if (id === 0) {
          box(x, y - 1, 1, 3, i % 2 ? '#cd8d4c' : '#ffd082');
          return;
        }
        box(x, y, 1, 1, i % 7 === 0 ? '#aa3522' : '#ffe49a');
      });
    }
    towns.forEach((t, i) => {
      if (visible(t.x, t.y, 12)) drawTown(t, i);
    });
  }

  // Keep a small overscan so pan and pinch within a chunk only need a blit.
  // A separate wall preview avoids evicting the active pan during the close-up.
  type Patch = { x: number; y: number; step: number; image: HTMLCanvasElement };
  let windowImage: Patch | undefined, wall: Patch | undefined;
  function draw(c: Context, x: number, y: number, w: number, h: number, view: MapView = wholeMap) {
    const sw = width / view.zoom,
      sh = height / view.zoom;
    const left = home.x + 0.5 + (view.x - 0.5) * width - sw / 2;
    const top = home.y + 0.5 + (view.y - 0.5) * height - sh / 2;
    // Pick detail from the current scale alone so revisiting a view is deterministic.
    let step = 1;
    while (Math.max(sw, sh) > 760 * step) step *= 2;
    let patch = view === wholeMap ? wall : windowImage;
    if (
      !patch ||
      left < patch.x ||
      top < patch.y ||
      left + sw > patch.x + patch.image.width * patch.step ||
      top + sh > patch.y + patch.image.height * patch.step ||
      patch.step !== step
    ) {
      const unit = size * step;
      const x0 = Math.floor((left - 12 * step) / unit),
        y0 = Math.floor((top - 12 * step) / unit);
      const cols = Math.ceil((left + sw + 12 * step) / unit) - x0,
        rows = Math.ceil((top + sh + 12 * step) / unit) - y0;
      const image = make(cols * size, rows * size),
        p = image.getContext('2d')!;
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) p.drawImage(tile(x0 + i, y0 + j, step), i * size, j * size);
      patch = { image, x: x0 * unit, y: y0 * unit, step };
      if (view === wholeMap) wall = patch;
      else windowImage = patch;
    }
    const { image } = patch;
    c.drawImage(
      image,
      (left - patch.x) / step,
      (top - patch.y) / step,
      sw / step,
      sh / step,
      x,
      y,
      w,
      h,
    );
  }
  return {
    project,
    draw,
    get points() {
      return points;
    },
    seed,
  };
}
export type Atlas = ReturnType<typeof createAtlas>;
