import { defineConfig } from 'astro/config';
import { craftMarkdown } from './src/craft/markdown.mjs';
import { seoFiles } from './src/craft/seo-build.mjs';
import { readerFiles } from './src/craft/reader-build.mjs';
import theme from './craft.config.ts';
export default defineConfig({
  site: theme.site.url,
  integrations: [seoFiles(theme.site.url), readerFiles()],
  publicDir: './static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  markdown: { processor: craftMarkdown, shikiConfig: { theme: 'github-dark', langAlias: { Shell: 'bash', Plain: 'text' } } },
});
