import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://blog.txgde.space',
  publicDir: './static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  markdown: { shikiConfig: { theme: 'github-dark', langAlias: { Shell: 'bash', Plain: 'text' } } },
});
