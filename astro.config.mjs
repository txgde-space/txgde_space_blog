import { defineConfig } from 'astro/config';
import theme from './craft.config.ts';
export default defineConfig({
  site: theme.site.url,
  publicDir: './static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  markdown: { shikiConfig: { theme: 'github-dark', langAlias: { Shell: 'bash', Plain: 'text' } } },
});
