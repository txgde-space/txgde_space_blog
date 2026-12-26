import type { Ctx } from '../pixels.ts';
import { valleyScene } from './valley.ts';
import { cherry } from './cherry.ts';
import { snow } from './snow.ts';
import { coast } from './coast.ts';

export const scenery = { valley: valleyScene, cherry, snow, coast };
export type SceneryId = keyof typeof scenery;
export type WindowChoice = 'random' | SceneryId | SceneryId[];

export function windowPool(choice: WindowChoice = 'random'): SceneryId[] {
  const ids = Object.keys(scenery) as SceneryId[];
  if (choice === 'random') return ids;
  const pool = Array.isArray(choice) ? choice : [choice];
  if (!pool.length || pool.some((id) => !ids.includes(id)) || new Set(pool).size !== pool.length)
    throw Error('scene.window 需要 random、单个窗景或不重复的非空列表，可选 ' + ids.join(' / '));
  return pool;
}

// Choose once per document. Storage may be disabled in private or local-file tabs.
export function pickWindow(pool: SceneryId[], previous?: string | null) {
  if (pool.length === 1) return pool[0];
  const choices = pool.filter((id) => id !== previous);
  return choices[Math.floor(Math.random() * choices.length)];
}

export function paintPanorama(c: Ctx, night: boolean, id: SceneryId) {
  const view = scenery[id];
  c.save();
  c.translate(-152, -31);
  view.sky(c, night);
  view.distant(c, night);
  view.near(c, night);
  view.animate(c, 0, night);
  c.restore();
}
