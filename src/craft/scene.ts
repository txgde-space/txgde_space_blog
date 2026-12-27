import { wood, gold, board, rivet, light, rect, rng, poly } from './pixels.ts';
import { components } from './components/index';
import { depths, type Layer, type ComponentOptions } from './component';
import { scenery, type SceneryId } from './scenery/index.ts';
import { envelope } from './envelope.ts';
import type { Frame } from './rack.ts';
import { deskIdle, deskPose, drawDeskBook, type DeskPose } from './desk-book.ts';
import { anchors, paintAtlas } from './atlas.ts';
// The room is authored in pixels at a reference camera. A layer at distance z
// has inverse depth k = focalLength / z. Off-axis perspective keeps verticals straight.
import type { Layout } from './preferences';
import type { Tool } from './config';
import { cameraFor, drawOpening, wallMap, liftChart, type Opening } from './opening.ts';
export type Target = Tool;
export type Binding = { row: number; order: number; label: string };
export type Hit = { id: Target | number; x: number; y: number; w: number; h: number };
type Ctx = CanvasRenderingContext2D;
type Factory = (width: number, height: number) => HTMLCanvasElement;
export type State = {
  started?: number;
  tilt?: { x: number; y: number };
  mx: number;
  my: number;
  pan: number;
  night: boolean;
  playing: boolean;
  t: number;
  bookTime: number;
  pet: number;
  hover: number;
  pull: number;
  zoom: number;
  cx: number;
  cy: number;
};
export const initial = (): State => ({
  mx: 0,
  my: 0,
  pan: 0,
  night: false,
  playing: false,
  t: 0,
  bookTime: 0,
  pet: 0,
  hover: -1,
  pull: 0,
  zoom: 1,
  cx: 320,
  cy: 180,
});
const palette = [
  ['#102741', '#124a68', '#1e7b96', '#49b8c0'],
  ['#3a182a', '#742132', '#b53b3d', '#e36c4e'],
  ['#19312b', '#245440', '#418356', '#80b965'],
  ['#301e48', '#4d2d6c', '#865196', '#c38abc'],
  ['#4d291f', '#934028', '#d8742b', '#f4ad52'],
  ['#1a2043', '#293866', '#465695', '#728ece'],
];
function spine(c: Ctx, w: number, h: number, index: number, p: string[]) {
  const rand = rng(index + 421);
  rect(c, 0, 0, w, h, p[0]);
  rect(c, 1, 1, w - 2, h - 1, p[1]);
  rect(c, 2, 1, w - 5, h - 3, p[2]);
  rect(c, 2, 2, 1, h - 5, p[3]);
  for (let i = 0; i < 20; i++)
    rect(
      c,
      1 + Math.floor(rand() * (w - 3)),
      1 + Math.floor(rand() * (h - 4)),
      1,
      2,
      rand() > 0.5 ? '#ffffff1c' : '#2e131832',
    );
  rect(c, 2, 5, w - 5, h - 10, '#10071961');
  for (const y of [2, h - 4]) {
    rect(c, 1, y, w - 3, 2, gold[2]);
    rect(c, 2, y, w - 5, 1, gold[4]);
  }
}
// Draw lettering at the device resolution, after scaling the pixel art.
const labelFont = '"Noto Sans CJK SC","Microsoft YaHei","PingFang SC",sans-serif';
function gild(c: Ctx, w: number, h: number, label: string) {
  c.save();
  c.translate((w - 1) / 2, h / 2);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const latin = /^[ -~]+$/.test(label);
  const chars = Array.from(label);
  const horizontal = /^\d{4}$/.test(label) && w >= 23;
  const size = Math.max(
    1,
    Math.min(w - 4, latin ? 8 : 7.6, latin ? 10 : (h - 11) / chars.length - 0.45),
  );
  c.font = 'bold ' + size + 'px ' + labelFont;
  if (latin && !horizontal) c.rotate(Math.PI / 2);
  const print = (text: string, y: number) => {
    c.fillStyle = '#1b0c17';
    c.fillText(text, 0, y + 0.7, horizontal ? w - 6 : h - 11);
    c.fillStyle = '#fff2bc';
    c.fillText(text, 0, y, horizontal ? w - 6 : h - 11);
  };
  if (latin) print(label, 0);
  else chars.forEach((char, i) => print(char, (i - (chars.length - 1) / 2) * (size + 0.45)));
  c.restore();
}
function nameplate(c: Ctx, title: string, row: number) {
  const y = 112 + 61 * row;
  rect(c, 61, y - 6, 61, 12, '#311922');
  rect(c, 62, y - 5, 59, 10, '#cc8a45');
  rect(c, 63, y - 4, 57, 8, '#5a2a20');
  for (const x of [65, 116]) rect(c, x, y - 1, 2, 2, '#ffcc6c');
  c.save();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#ffde8f';
  c.font = 'bold 6.6px ' + labelFont;
  c.fillText(title, 91.5, y, 46);
  c.restore();
}
export class Library {
  make: Factory;
  view: SceneryId = Object.keys(scenery)[0];
  switchable = false;
  hits: Hit[] = [];
  count: number;
  private sceneryKey?: string;
  private previousLook?: number;
  private revisions = new Map<string, number>();
  private offsets = new Map<string, [number, number]>();
  offset(id: string): [number, number] {
    return this.offsets.get(id) ?? [0, 0];
  }
  private layers = new Map<Layer, string[]>();
  private cache = new Map<string, HTMLCanvasElement>();
  bindings: Binding[];
  rows: number[][];
  spines: NonNullable<Opening['spine']>[];
  enabled: Tool[];
  overrides: Record<string, ComponentOptions>;
  friendCount: number;
  mapSize = { width: 327, height: 192, vertical: false };
  projects: Frame[] = [];
  rackPosition = 0;
  projectArrows: { x: number; y: number; w: number; h: number }[] = [];
  projectSlots: { x: number; y: number; w: number; h: number }[] = [];
  desk?: DeskPose;
  terrain() {
    const { width, height, vertical } = this.mapSize;
    // Keep pixels square as the map changes shape. Bucket the resolution
    // and replace the old raster instead of caching every window size.
    const rows = vertical ? 280 : 192;
    const cols = Math.max(112, Math.min(768, Math.round((rows * width) / (height * 8)) * 8));
    const key = vertical ? 'portrait' : 'landscape';
    const cached = this.cache.get(key);
    if (cached?.width === cols) return cached;
    const surface = this.make(cols, rows);
    paintAtlas(surface.getContext('2d')!, anchors(this.friendCount, vertical), 0);
    this.cache.set(key, surface);
    return surface;
  }
  constructor(
    make: Factory,
    bindings: Binding[],
    enabled?: Tool[],
    friendCount = 2,
    overrides: Record<string, ComponentOptions> = {},
    layout: Layout = {},
  ) {
    this.friendCount = friendCount;
    this.enabled = enabled ?? Object.keys(components).filter((id) => id !== 'music');
    this.overrides = overrides;
    // Resolve offsets once. The same coordinates drive rendering, hit tests and flights.
    for (const [id, item] of Object.entries(components)) {
      const plane = item.layer ?? 'desk';
      const [x, y] = overrides[id]?.offset ?? [0, 0];
      const [tx, ty] = (plane === 'desk' || plane === 'table' ? layout.table : undefined) ?? [0, 0];
      const [dx, dy] = (id === 'book' || id === 'letter' || id === 'map' ? layout[id] : undefined) ?? [0, 0];
      this.offsets.set(id, [x + tx + dx, y + ty + dy]);
    }
    this.offsets.set('shelf', layout.shelf ?? [0, 0]);
    const order = (id: string) => overrides[id]?.order ?? components[id].order ?? 0;
    for (const id of [...this.enabled].sort((a, b) => order(a) - order(b))) {
      const item = components[id];
      if (!item.draw) continue;
      const plane = item.layer ?? 'desk';
      if (!this.layers.has(plane)) this.layers.set(plane, []);
      this.layers.get(plane)!.push(id);
    }
    this.bindings = bindings;
    this.rows = [0, 1, 2].map((row) =>
      bindings
        .map((_, i) => i)
        .filter((i) => bindings[i].row === row)
        .sort((a, b) => bindings[a].order - bindings[b].order),
    );
    this.spines = bindings.map((_, i) => {
      const row = this.bindings[i].row;
      const col = this.rows[row].indexOf(i);
      const step = 138 / this.rows[row].length;
      const rand = rng(46891 + i * 147);
      const h = 43 + Math.floor(rand() * 6);
      const w = Math.min(32, Math.floor(step)),
        x = 23 + Math.floor((col + 0.5) * step - w / 2),
        y = 107 + row * 61 - h;
      const tone = [
        [0, 0, 5, 2, 2, 5, 0, 5],
        [3, 5, 5, 5, 5, 3, 2, 4],
        [1, 1, 4, 1, 4, 1, 1, 3],
      ][row][col];
      return { id: i, x, y, w, h, colors: palette[tone] };
    });
    this.make = make;
    this.count = bindings.length;
  }
  pick(x: number, y: number, hover = false) {
    const contains = (h: Hit) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h;
    return this.hits.findLast((hit) =>
      contains(hit) && (hover || typeof hit.id === 'number' || !components[hit.id]?.decorative)
    )?.id;
  }
  draw(c: Ctx, state: State, width: number, height: number, names: string[] = [], opening?: Opening) {
    this.hits = [];
    const has = (id: Tool) => this.enabled.includes(id);
    const scale = Math.max(width / 758, height / 435, Math.min(width / 640, height / 360));
    const shelfShift = this.offset('shelf');
    const shift = opening ? this.offset(opening.source === 'desk' ? 'book' : opening.source) : undefined;
    const [ox, oy] = shift ?? [0, 0];
    const { mx, my, pan, night, t, hover, pull, zoom, cx, cy } = opening
      ? cameraFor(state, opening, scale, width, height, shift)
      : state;
    // Only rasterize projected props once the camera has settled.
    const steady = !opening && mx === this.previousLook && scale * zoom <= 3;
    this.previousLook = mx;
    const s = scale * zoom;
    const originX = width / 2 - (cx + pan) * s,
      originY = height / 2 - cy * s;
    const vanX = 320 + mx * 35,
      vanY = 154 + my * 20;
    const layer = (k: number, shift?: [number, number]) => {
      const x = mx * (1 - k) * 35 + (shift?.[0] ?? 0),
        y = my * (1 - k) * 20 + (shift?.[1] ?? 0);
      c.setTransform(s, 0, 0, s, originX + x * s, originY + y * s);
      const hit = (id: Hit['id'], l: number, b: number, w: number, h: number) => {
        this.hits.push({ id, x: originX + (l + x) * s, y: originY + (b + y) * s, w: w * s, h: h * s });
      };
      // Back corners of a box are farther from the camera, on rays to the vanishing point.
      const box = (l: number, b: number, w: number, h: number, d: number, side: string, top: string) => {
        const v = 1 / (1 + (d * k) / 410);
        const x1 = vanX - x + (l - vanX + x) * v,
          x2 = x1 + w * v,
          y1 = vanY - y + (b - vanY + y) * v,
          y2 = y1 + h * v;
        if (l < x1) poly(c, side, [l + w, b], [x2, y1], [x2, y2], [l + w, b + h]);
        if (l > x1) poly(c, side, [l, b], [x1, y1], [x1, y2], [l, b + h]);
        if (b > y1) poly(c, top, [l, b], [x1, y1], [x2, y1], [l + w, b]);
        if (b + h < y2) poly(c, top, [l, b + h], [x1, y2], [x2, y2], [l + w, b + h]);
        rect(c, l, b, w, h, side);
      };
      return { hit, box };
    };
    const sprite = (
      key: string,
      w: number,
      h: number,
      paint: (p: Ctx) => void,
      x = 0,
      y = 0,
      density = 1,
      revision?: number,
    ) => {
      if (revision !== undefined && this.revisions.get(key) !== revision) {
        this.cache.delete(key);
        this.revisions.set(key, revision);
      }
      if (!this.cache.has(key)) {
        const surface = this.make(w, h);
        const p = surface.getContext('2d')!;
        p.imageSmoothingEnabled = false;
        paint(p);
        this.cache.set(key, surface);
      }
      c.drawImage(this.cache.get(key)!, x, y, w / density, h / density);
    };
    const render = (plane: Layer) => {
      const projection = layer(depths[plane], plane === 'shelf' ? shelfShift : undefined);
      for (const id of this.layers.get(plane) ?? []) {
        const item = components[id];
        const [dx, dy] = id === 'shelf' ? [0, 0] : this.offset(id);
        c.save();
        c.translate(dx, dy);
        item.draw!({
          c,
          room: this,
          night,
          t,
          mx,
          steady,
          state,
          has,
          opening,
          width,
          height,
          settings: this.overrides[id]?.settings ?? {},
          sprite: (key, ...args) => sprite(id + ':' + key, ...args),
          hit: (x, y, w, h) => {
            if (!item.decorative || this.overrides[id]?.label) projection.hit(id, x + dx, y + dy, w, h);
          },
        });
        c.restore();
      }
    };
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingEnabled = false;
    rect(c, 0, 0, width, height, '#190e1b');
    render('backdrop');
    const frame = layer(0.99);
    frame.box(179, 26, 285, 212, 22, wood[0], wood[1]);
    if (this.switchable) frame.hit('window', 190, 37, 263, 185);
    c.save();
    c.beginPath();
    c.rect(187, 33, 267, 194);
    c.clip();
    const view = scenery[this.view];
    const key = this.view + ':' + night;
    if (key !== this.sceneryKey) {
      // The fade owns the previous frame. Don't retain three full surfaces per visited view.
      for (const part of ['sky', 'distant', 'near']) this.cache.delete(part);
      this.sceneryKey = key;
    }
    layer(0.03);
    sprite('sky', 640, 360, (p) => view.sky(p, night));
    layer(0.19);
    sprite('distant', 640, 300, (p) => view.distant(p, night));
    layer(0.4);
    sprite('near', 640, 300, (p) => view.near(p, night));
    view.animate(c, t, night);
    c.restore();
    layer(0.99);
    sprite(
      'window-frame',
      296,
      214,
      (p) => {
        p.translate(-176, -25);
        for (const x of [180, 453]) board(p, x, 25, 10, 208, 3, x, true);
        board(p, 178, 26, 285, 11, 3, 77);
        board(p, 176, 222, 291, 15, 4, 45);
        for (const x of [219, 421]) {
          rect(p, x, 35, 6, 188, '#412027');
          rect(p, x + 4, 36, 2, 187, '#ab602e');
        }
        rect(p, 189, 67, 264, 5, '#49232a');
        rect(p, 189, 70, 264, 2, '#96502c');
      },
      176,
      25,
    );
    if (!night) light(c, 367, 92, 167, '#ffdc682b');
    const shelf = layer(depths.shelf, shelfShift);
    if (has('shelf')) shelf.box(6, 45, 169, 218, 42, '#43202a', '#5d2826');
    render('shelf');
    const lettering: Array<() => void> = [];
    const paintLabel = (i: number) => {
      const { w, h, colors } = this.spines[i];
      sprite('label' + i, w, h, (p) => spine(p, w, h, i, colors));
    };
    const drawSpine = (i: number, amount: number) => {
      const { x, y, w, h } = this.spines[i];
      if (opening?.spine?.id === i) {
        rect(c, x, y, w, h, '#130914c9');
        return;
      }
      const f = 1 + amount * 0.018;
      const dx = (x - vanX) * (f - 1),
        dy = (y - vanY) * (f - 1);
      if (amount > 0) {
        rect(c, x, y, w, h, '#150a13af');
        const edge = x + dx + w * f;
        poly(c, '#5a3328', [edge, y + dy], [x + w, y], [x + w, y + h], [edge, y + dy + h * f]);
        if (y > vanY) poly(c, '#fade92', [x + dx, y + dy], [x, y], [x + w, y], [edge, y + dy]);
      }
      c.save();
      c.translate(x + dx, y + dy);
      c.scale(f, f);
      paintLabel(i);
      lettering.push(() => {
        c.save();
        c.translate(x + dx, y + dy);
        c.scale(f, f);
        gild(c, w, h, this.bindings[i].label);
        c.restore();
      });
      if (amount > 0.02) {
        rect(c, 0, 0, w, h, '#ffed7a29');
        c.strokeStyle = '#ffe297';
        c.lineWidth = 1;
        c.strokeRect(0, 0, w, h);
      }
      c.restore();
      if (has('shelf')) shelf.hit(i, x, y, w, h);
    };
    if (has('shelf')) {
      for (let i = 0; i < this.count; i++) if (i !== hover) drawSpine(i, 0);
      for (let j = 0; j < 3; j++) {
        const b = 57 + 61 * j;
        const shade = c.createLinearGradient(0, b, 0, b + 51);
        shade.addColorStop(0, '#14081996');
        shade.addColorStop(0.51, '#18092105');
        shade.addColorStop(1, '#0d06175c');
        c.fillStyle = shade;
        c.fillRect(21, b, 140, 51);
      }
      if (hover >= 0 && hover < this.count) drawSpine(hover, pull);
    }
    const sill = layer(1.29);
    sill.box(185, 223, 270, 15, 31, wood[0], wood[4]);
    board(c, 184, 224, 273, 13, 4, 66);
    for (const x of [189, 451]) rivet(c, x, 229);
    render('sill');
    if (night) {
      c.save();
      layer(0.99);
      c.beginPath();
      c.rect(-320, -160, 1165, 680);
      c.rect(190, 37, 263, 185);
      c.clip('evenodd');
      c.fillStyle = '#10163c8c';
      c.fillRect(-320, -160, 1165, 680);
      c.restore();
      light(c, 342, 141, 135, '#4c91d532');
    } else {
      light(c, 324, 189, 220, '#ffbd4e29');
      poly(c, '#ffdf7410', [352, 37], [395, 37], [218, 247], [99, 247]);
    }
    layer(depths.shelf, shelfShift);
    if (has('shelf')) names.forEach((name, i) => nameplate(c, name, i));
    for (const draw of lettering) draw();
    render('light');
    render('wall');
    this.projectSlots = [];
    this.projectArrows = [];
    render('rack');
    render('canopy');
    render('hanging');
    render('table');
    this.desk = undefined;
    render('desk');
    render('dust');
    c.setTransform(1, 0, 0, 1, 0, 0);
    const edge = c.createRadialGradient(
      width / 2,
      height * 0.47,
      Math.min(width, height) * 0.23,
      width / 2,
      height * 0.5,
      Math.hypot(width, height) * 0.58,
    );
    if (opening?.source === 'desk') {
      // The book leaves the desk in screen space. The camera zoom behind
      // it must not enlarge the departing book a second time.
      const base = scale * state.zoom;
      const pose = deskPose(
        width,
        height,
        base,
        width / 2 + (316 + ox - state.mx * 30.8 - state.cx - state.pan) * base,
        height / 2 + (270 + oy - state.my * 17.6 - state.cy) * base,
        opening,
        deskIdle(state.bookTime, this.overrides.book?.settings),
      );
      this.desk = pose;
      rect(c, 0, 0, width, height, 'rgba(23,10,27,' + pose.dim + ')');
      // Once the live listing covers it, retire the miniature, including its offscreen leaf.
      c.save();
      c.globalAlpha = Math.max(0, Math.min(1, (0.94 - opening.progress) / 0.12));
      drawDeskBook(c, pose, night, mx);
      c.restore();
    } else if (opening?.source === 'letter') {
      envelope(
        c,
        night,
        opening.progress,
        (x, y) => [originX + (x + ox - mx * 30.8) * s, originY + (y + oy - my * 17.6) * s],
        opening.ratio,
      );
    } else if (opening?.source === 'shelf')
      drawOpening(
        c,
        opening,
        s,
        (k, x, y) => [originX + (x + ox + mx * (1 - k) * 35) * s, originY + (y + oy + my * (1 - k) * 20) * s],
        (i) => {
          paintLabel(i);
          const { w, h } = this.spines[i];
          gild(c, w, h, this.bindings[i].label);
        },
      );
    c.save();
    if (opening && opening.source !== 'map') {
      const exposure = Math.min(1, Math.max(0, (opening.progress - 0.18) / 0.52));
      c.globalAlpha = 1 - exposure * exposure * (3 - 2 * exposure);
    }
    if (night) {
      rect(c, 0, 0, width, height, '#13163822');
      if (has('candles')) {
        const [x, y] = this.offset('candles');
        light(
          c,
          originX + (203 + x - mx * 30.8) * s,
          originY + (265 + y - my * 17.6) * s,
          115 * s,
          '#ffaf412c',
        );
      }
    }
    edge.addColorStop(0, '#16091b00');
    edge.addColorStop(0.63, '#17091c22');
    edge.addColorStop(1, '#0a0614ce');
    c.fillStyle = edge;
    c.fillRect(0, 0, width, height);
    c.restore();
    if (opening?.source === 'map') {
      liftChart(c, this.terrain(), opening, s, [
        originX + (wallMap.x + ox + wallMap.w / 2 - mx * 0.07 * 35) * s,
        originY + (wallMap.y + oy + wallMap.h / 2 - my * 0.07 * 20) * s,
      ]);
    }
  }
}
