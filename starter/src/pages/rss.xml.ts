import rss from '@astrojs/rss';
import theme from '../../craft.config';
import { posts } from '../lib/posts';
const { site } = theme;
export const GET = () =>
  rss({
    site: site.url,
    title: site.title,
    description: site.description || site.title,
    items: posts.map(({ entry, time }) => ({
      title: entry.title,
      description: entry.description,
      pubDate: new Date(time),
      link: entry.url,
      categories: entry.categories,
    })),
  });
