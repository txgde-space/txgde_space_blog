import type { MarkdownInstance } from 'astro';
import { normalizePost } from '../craft/content';
const files = import.meta.glob<MarkdownInstance<Record<string, unknown>>>('../content/posts/**/*.md', {
  eager: true,
});
const paths = new Set<string>();
export const posts = Object.entries(files)
  .filter(([, m]) => !m.frontmatter.draft)
  .map(([path, m]) => {
    const meta = m.frontmatter;
    const slug = String(meta.slug ?? path.split('/').pop()!.slice(0, -3)).trim();
    if (!slug || /[\\/?#%]/.test(slug) || ['.', '..'].includes(slug) || paths.has(slug))
      throw new Error('无效或重复的 slug ' + slug);
    paths.add(slug);
    const words = m.rawContent().match(/[\p{Script=Han}]|[\w]+/gu)?.length ?? 0;
    const entry = normalizePost(
      meta,
      '/posts/' + encodeURIComponent(slug) + '/',
      Math.max(1, Math.ceil(words / 300)),
    );
    const date = meta.date ?? meta.published ?? meta.pubDate ?? meta.pubDatetime;
    return {
      slug,
      entry,
      date: String(date),
      updated: typeof meta.updated === 'string' ? meta.updated : undefined,
      author: typeof meta.author === 'string' ? meta.author : undefined,
      headings: m.getHeadings(),
      Content: m.Content,
      time: Date.parse(String(date)) || Date.parse(entry.day),
    };
  })
  .sort((a, b) => b.time - a.time);
