// Distances are in the unrotated book's coordinates, even in CSS landscape.
type Point = { x: number; y: number; distance: number };

// Split the sheet on a moving crease. The corner leads, then the crease swings
// towards the diagonal and the free edges bow back towards the binding.
export function foldGeometry(w: number, h: number, progress: number) {
  const diagonal = Math.atan2(h, w);
  const swing = Math.min(0.24, diagonal * 0.8, (Math.PI / 2 - diagonal) * 0.8);
  const angle = diagonal + (1 - 2 * progress) * swing;
  const nx = Math.cos(angle),
    ny = Math.sin(angle);
  const span = w * nx + h * ny;
  const offset = span * (1 - progress);
  const point = (x: number, y: number): Point => ({ x, y, distance: nx * x + ny * y - offset });
  const rect = [point(0, 0), point(w, 0), point(w, h), point(0, h)];
  const face: Point[] = [],
    back: Point[] = [];
  for (let i = 0; i < 4; i++) {
    const a = rect[i],
      b = rect[(i + 1) % 4];
    (a.distance <= 0 ? face : back).push(a);
    const crosses = a.distance > 0 ? b.distance <= 0 : b.distance > 0;
    if (!crosses) continue;
    const t = a.distance / (a.distance - b.distance);
    const cut = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, distance: 0 };
    face.push(cut);
    back.push(cut);
  }

  const radius = Math.min(w, h) * 0.135 * Math.sin(progress * Math.PI);
  function fold(x: number, y: number) {
    const d = nx * x + ny * y - offset;
    const bow = radius * Math.sin((Math.PI * d) / span);
    const reach = 2 * d - bow;
    return { x: x - nx * reach, y: y - ny * reach - bow * 0.65 };
  }
  const edge = [];
  for (let i = 0; i < back.length; i++) {
    const a = back[i],
      b = back[(i + 1) % back.length];
    const segments = a.distance || b.distance ? 16 : 1;
    for (let j = 0; j < segments; j++) {
      const t = j / segments;
      edge.push(fold(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t));
    }
  }
  return { face, back, edge, nx, ny, offset, radius, fold };
}

// The live DOM carries the printed face. Draw only the exposed reverse side,
// the glint on the roll, and the two shadows on the flat pages.
export function paintCurl(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  progress: number,
  night: boolean,
  reverse = false,
) {
  c.clearRect(0, 0, w, h);
  if (progress <= 0) return reverse ? 'inset(100%)' : 'none';
  if (progress >= 1) return reverse ? 'none' : 'inset(100%)';
  const { face, back, edge, nx, ny, offset, radius, fold } = foldGeometry(w, h, progress);
  const gradient = (from: number, to: number) =>
    c.createLinearGradient(
      nx * (offset + from),
      ny * (offset + from),
      nx * (offset + to),
      ny * (offset + to),
    );
  c.save();
  c.transform(nx, ny, -ny, nx, 0, 0);
  const shade = c.createLinearGradient(offset - radius, 0, offset + radius * 1.6, 0);
  shade.addColorStop(0, '#1a0c1500');
  shade.addColorStop(0.39, night ? '#0e0414bb' : '#52201485');
  shade.addColorStop(1, '#1a0c1500');
  c.fillStyle = shade;
  // The shade is transparent outside the crease. Rasterize just that strip.
  c.fillRect(offset - radius, -w, radius * 2.6, w + h);
  c.restore();

  c.save();
  c.beginPath();
  for (const p of edge) c.lineTo(p.x, p.y);
  c.closePath();
  const paper = gradient(0, -radius * 2.8);
  const colors = night
    ? ['#4b3031', '#916651', '#634338', '#37272b', '#473135']
    : ['#bf8048', '#fff6d9', '#f5d195', '#ddb06f', '#f7dba4'];
  [0, 0.13, 0.34, 0.64, 1].forEach((t, i) => paper.addColorStop(t, colors[i]));
  c.shadowColor = night ? '#090411b0' : '#45201070';
  c.shadowBlur = Math.min(28, radius * 0.55);
  c.shadowOffsetY = radius * 0.12;
  c.fillStyle = paper;
  c.fill();
  c.shadowColor = 'transparent';
  c.strokeStyle = night ? '#deab7270' : '#fff5cbcf';
  c.lineWidth = 1.3;
  c.stroke();

  // The two inset rules bend with the sheet. Their stepped corner gives the
  // eye a fixed point on the paper as the crease sweeps across the book.
  c.clip();
  const unit = Math.min(4, Math.min(w, h) / 145);
  const line = (x: number, y: number) => {
    const p = fold(w - x, h - y);
    c.lineTo(p.x, p.y);
  };
  c.strokeStyle = night ? '#ffce8c52' : '#9453224d';
  for (const inset of [3, 4.25]) {
    const m = inset * unit;
    c.beginPath();
    for (let j = 16; j >= 0; j--) line(m, m + 4 * unit + (h * j) / 16);
    line(m + 2 * unit, m + 4 * unit);
    line(m + 2 * unit, m + 2 * unit);
    line(m + 4 * unit, m + 2 * unit);
    for (let j = 0; j <= 16; j++) line(m + 4 * unit + (w * j) / 16, m);
    c.lineWidth = inset === 3 ? 1.5 : 0.8;
    c.stroke();
  }
  c.restore();
  // Keep the live page unclipped in both directions. On a reverse turn the
  // departing page occupies the opposite half-plane behind the lifted leaf.
  const visible = reverse ? back : face;
  // The article and index can have different intrinsic sizes. Percentages
  // keep the clipping line on the canvas crease after either sheet is fitted.
  return 'polygon(' + visible.map(({ x, y }) => (100 * x) / w + '% ' + (100 * y) / h + '%').join(',') + ')';
}
