import type { CraftConfig } from './src/craft/config.ts';

// Advanced options live in config/*.ts.
export default {
  site: {
    title: 'AstroCraft',
    url: 'https://example.org',
    description: '基于 Astro 构建的像素风个人博客。',
    favicon: '/leaf.svg',
    logo: true,
  },

  i18n: { defaultLocale: 'zh-CN' }, // languages: ['zh-CN', 'en']

  siteInfo: { since: '2026-01-01T00:00:00+08:00' },

  analytics: { vercount: false, scripts: [] },

  profile: {
    name: 'Site Author',
    avatar: '/leaf.svg',
    bio: '记录开发笔记、阅读摘录与日常思考。',
    links: [{ name: '邮件联系', url: 'mailto:hello@example.org' }],
  },

  navigation: [
    { name: '文章目录', icon: 'book', url: '/posts/' },
    { name: 'RSS', icon: 'beacon', url: '/rss.xml' },
  ],

  footer: {
    customHtml: '',
    scripts: [], // e.g. [{ src: '/footer.js' }]
    copyright: '© {year} {author}. All Rights Reserved.',
    links: [
      { name: 'RSS', url: '/rss.xml' },
      { name: 'Sitemap', url: '/sitemap.xml' },
    ],
    poweredBy: [
      { name: 'Astro', url: 'https://astro.build/' },
      { name: 'AstroCraft', url: 'https://github.com/txgde-space/astro-craft' },
    ],
    records: [], // 备案链接，每项填写 name 和 url
  },

  posts: { perPage: 6, shelfSize: 8, historyLimit: 30 },

  license: {
    enable: true,
    name: 'CC BY-NC-SA 4.0',
    url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
  },

  projects: {
    items: [
      { name: '文章归档', shortName: '文章归档', url: '/posts/', icon: 'book' },
      { name: 'RSS 订阅', shortName: '订阅更新', url: '/rss.xml', icon: 'beacon' },
    ],
  },

  friends: [
    {
      name: '示例站点',
      url: 'https://example.org/',
      avatar: '/leaf.svg',
      description: '示例友链条目，可在 craft.config.ts 中修改。',
    },
  ],

  letter: { url: '/posts/friend-guide/' },

  music: {
    // api: 'https://example.org/api/playlist',
    // fields: { list: 'data.songs', title: 'name', artist: 'artist.name', src: 'url' },
    volume: 0.4,
    loop: true,
  },

  features: {},

  seo: { image: '/share.png', verification: { google: '', bing: '', baidu: '' } },
} satisfies CraftConfig;
