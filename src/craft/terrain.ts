// The coordinate field is independent of screen size, tile order and settlements.
export type Village = { x: number; y: number; id: number };
export function configuredSeed(value: unknown) {
  if (value == null || (typeof value === 'string' && !value.trim())) return undefined;
  if (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 0xffffffff)
    return value;
  throw Error('map.settings.seed 需要 0–4294967295 之间的整数或空值');
}

export function resolveSeed(value: unknown) {
  return configuredSeed(value) ?? Math.floor(Math.random() * 4294967296);
}

export function createWorld(seed: number) {
  function hash(x: number, y: number, s: number) {
    let n = Math.imul(x, 0x1f1f1f1f) ^ Math.imul(y, 0x5f356495) ^ Math.imul(seed + s, 0x6c8e9cf5);
    n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
    n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function field(x: number, y: number, k: number, s: number) {
    x /= k;
    y /= k;
    const a = Math.floor(x),
      b = Math.floor(y);
    let u = x - a,
      v = y - b;
    u *= u * (3 - 2 * u);
    v *= v * (3 - 2 * v);
    return (
      (1 - v) * ((1 - u) * hash(a, b, s) + u * hash(a + 1, b, s)) +
      v * ((1 - u) * hash(a, b + 1, s) + u * hash(a + 1, b + 1, s))
    );
  }
  function height(x: number, y: number) {
    return (
      0.56 * field(x, y, 86, 4) +
      0.27 * field(x, y, 34, 8) +
      0.12 * field(x, y, 12, 6) +
      0.05 * field(x, y, 4, 2)
    );
  }
  function sample(x: number, y: number) {
    const detail = field(x, y, 5, 106) - 0.5;
    const h = height(x, y);
    const river = Math.abs(field(x + 18 * field(x, y, 35, 72), y, 65, 5) - 0.49 + detail * 0.035);
    const level = Math.min(h - 0.3, (river - 0.026) * 1.45);
    if (level < 0) return { id: 0, h: level };
    if (level < 0.019) return { id: 1, h: level };
    const heat = field(x, y, 115, 34) * 0.8 + field(x, y, 24, 35) * 0.2;
    const wet = field(x, y, 65, 17) * 0.73 + field(x, y, 20, 11) * 0.27 + 0.11 * detail;
    const alpine = h + 0.14 * (0.5 - heat) + 0.03 * detail;
    if (alpine > 0.71 || heat < 0.14) return { id: 7, h };
    if (alpine > 0.65) return { id: 6, h };
    if (heat > 0.51 && wet < 0.44) return { id: wet < 0.24 ? 5 : 4, h };
    if (wet > 0.55 || heat < 0.3) return { id: heat < 0.38 ? 8 : 3, h };
    return { id: 2, h };
  }

  // Search outward from a preferred location. Check the complete footprint
  // before accepting a candidate, without changing a single terrain cell.
  function site(ax: number, ay: number, towns: Village[]): Village {
    let best: Village | undefined;
    let score = Infinity;
    for (let radius = 0; ; radius += 2) {
      if (best && radius >= Math.min(24, score)) return best;
      // Visit only the perimeter. Interior rows have just two endpoints.
      for (let dy = -radius; dy <= radius; dy += 2)
        for (let dx = -radius; dx <= radius; dx += Math.abs(dy) === radius ? 2 : 2 * radius) {
          const distance = Math.hypot(dx, dy);
          if (distance >= score) continue;
          const x = ax + dx,
            y = ay + dy;
          if (towns.some((t) => (t.x - x) ** 2 + (t.y - y) ** 2 < 56 ** 2)) continue;
          const { id } = sample(x, y);
          if (id < 2) continue;
          let lo = 1,
            hi = 0,
            mixed = 0,
            ok = true;
          outer: for (let j = -8; j <= 8; j += 4)
            for (let i = -11; i <= 11; i += 2) {
              const t = sample(x + i, y + j);
              if (t.id < 2) {
                ok = false;
                break outer;
              }
              lo = Math.min(lo, t.h);
              hi = Math.max(hi, t.h);
              if (t.id !== id) mixed++;
            }
          const cost = distance + 100 * (hi - lo) + mixed * 0.47;
          if (!ok || hi - lo > 0.22 || cost >= score) continue;
          land: for (let j = -8; j <= 8; j++)
            for (let i = -11; i <= 11; i++) {
              if (sample(x + i, y + j).id < 2) {
                ok = false;
                break land;
              }
            }
          if (ok) {
            best = { x, y, id };
            score = cost;
          }
        }
    }
  }

  // Fixed ring capacity keeps existing sites in place when a link is appended.
  // Use the URL to vary its bearing without depending on the current viewport.
  function settle(urls: string[]) {
    const home = site(0, 0, []);
    const towns = [home];
    for (const [i, url] of urls.entries()) {
      let key = 0;
      for (const ch of url) key = (Math.imul(key, 31) + ch.charCodeAt(0)) | 0;
      const ring = Math.floor((1 + Math.sqrt(1 + i)) / 2);
      const slot = i - 4 * ring * (ring - 1);
      const order = [4, 0, 2, 6, 1, 5, 3, 7][slot % 8] * ring + Math.floor(slot / 8);
      const a = ((order + (hash(key, 0, 31) - 0.5) * 0.32) * Math.PI) / (4 * ring) - 0.32;
      const x = home.x + Math.round(Math.cos(a) * 100 * ring);
      const y = home.y + Math.round(Math.sin(a) * 82 * ring);
      towns.push(site(x, y, towns));
    }
    return towns;
  }
  return { field, hash, sample, settle };
}
