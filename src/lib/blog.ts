import type { MarkdownInstance } from 'astro';

interface Meta {
  title: string;
  date: string;
  description: string;
  tags?: string[];
  categories?: string[];
  draft?: boolean;
  slug?: string;
  shortTitle?: string;
  cover?: number;
}
import { classic } from '../../craft.config';
export const name = classic.title;
export { avatar, summary } from '../../craft.config';
export const pageSize = classic.pageSize;
export const pageUrl = (n: number) => (n === 1 ? '/posts/' : '/page/' + n + '/');
export const tagUrl = (tag: string) => '/tags/' + encodeURIComponent(tag.replace(/^\./, '')) + '/';
export const categoryUrl = (label: string) =>
  '/categories/' + label.split('/').map(encodeURIComponent).join('/') + '/';

const files = import.meta.glob<MarkdownInstance<Meta>>('../../source/_posts/*.md', { eager: true });
export const posts = Object.values(files)
  .filter((m) => !m.frontmatter.draft)
  .map((m) => {
    const {
      date,
      title,
      description,
      categories = ['未分类'],
      tags = [],
      slug,
      shortTitle,
      cover,
    } = m.frontmatter;
    // Preserve case, spaces and punctuation in legacy filenames. Dates are local UTC+8.
    const day = date.slice(0, 10);
    const filename = slug || m.file.split('/').pop()!.slice(0, -3);
    const path = day.replaceAll('-', '/') + '/' + filename;
    const words = m.rawContent().match(/[\p{Script=Han}]|[\w]+/gu)?.length || 0;
    return {
      title,
      description,
      date,
      day,
      path,
      categories,
      tags: [...new Set(tags.map(String))],
      display: shortTitle || title.replace(/^(【学习笔记】|\[学习笔记\])/, ''),
      cover,
      minutes: Math.max(1, Math.ceil(words / 300)),
      url: '/' + path.split('/').map(encodeURIComponent).join('/') + '/',
      Content: m.Content,
      headings: m.getHeadings(),
    };
  })
  .sort((a, b) => b.date.localeCompare(a.date))
  .map((post, i) => {
    // Select varied default illustrations for consecutive posts in a series.
    const choices = post.categories.includes('CTF') ? [5, 1, 2, 4] : [4, 1, 3, 2];
    return { ...post, cover: post.cover ?? choices[i % choices.length] };
  });

export type Post = (typeof posts)[number];
function groupBy(labels: (post: Post) => string[]) {
  const map = new Map<string, Post[]>();
  for (const post of posts)
    for (const key of labels(post)) {
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(post);
    }
  return [...map.entries()].sort((a, b) => b[1].length - a[1].length);
}
export const tags = groupBy((p) => p.tags);
export const categories = groupBy((p) =>
  p.categories.map((_, i) => p.categories.slice(0, i + 1).join('/')),
);
export const topCategories = categories.filter(([label]) => !label.includes('/'));
export const years = groupBy((p) => [p.day.slice(0, 4)]);
export const months = groupBy((p) => [p.day.slice(0, 7).replace('-', '/')]);
