// Astro reads only the raw site URL. Keep optional files inside the Vite module graph.
import base from '../../craft.config';
import { defineCraftConfig, type AdvancedConfig, type ConfigInput } from './config';

const files = import.meta.glob('../../config/*.ts', { eager: true, import: 'default' });
const groups = [
  'scene',
  'appearance',
  'animation',
  'reader',
  'layout',
  'components',
] as const satisfies readonly (keyof AdvancedConfig)[];
const advanced: AdvancedConfig = {};
for (const [path, value] of Object.entries(files)) {
  const key = path.split('/').pop()!.slice(0, -3);
  if (!groups.some((group) => group === key)) throw Error('未知高级配置文件 ' + path);
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw Error(path + ' 应默认导出配置对象');
  Object.assign(advanced, { [key]: value });
}
export const settings: ConfigInput = { ...base, ...advanced };
export default defineCraftConfig(settings);
export { components } from './components/index';
export { scenery } from './scenery/index';
