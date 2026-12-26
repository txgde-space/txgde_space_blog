import { defineConfig } from 'astro/config';
import theme from './craft.config.ts';
export default defineConfig({
  site: theme.site.url,
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  markdown: { shikiConfig: { theme: 'github-dark' } },
});
