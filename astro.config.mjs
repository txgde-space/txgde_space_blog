import { defineConfig } from 'astro/config';
import { craftMarkdown } from './src/craft/markdown.mjs';
import theme from './craft.config.ts';
export default defineConfig({
  site: theme.site.url,
  publicDir: './static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  markdown: { processor: craftMarkdown, shikiConfig: { theme: 'github-dark', langAlias: { Shell: 'bash', Plain: 'text' } } },
});
