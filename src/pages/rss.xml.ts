import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { posts, name, summary } from '../lib/blog';
export const GET = ({ site }: APIContext) =>
  rss({
    title: name,
    description: summary,
    site: site!,
    items: posts.map((p) => ({
      title: p.title,
      description: p.description,
      link: p.url,
      pubDate: new Date(p.date.replace(' ', 'T') + '+08:00'),
      categories: p.categories,
    })),
  });
