// The Astro config loader only needs the raw site URL. Resolve packages inside Vite.
import settings from '../../craft.config';
import { defineCraftConfig } from './config';
export default defineCraftConfig(settings);
export { settings };
export { components } from './components/index';
export { scenery } from './scenery/index';
