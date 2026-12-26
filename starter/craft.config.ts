import type { CraftConfig } from './src/craft/config.ts';

export default {
  site: {
    title: 'AstroCraft',
    url: 'https://example.org',
    description: '一间湖畔书房，收藏笔记和旅行见闻。',
    lang: 'zh-CN',
    favicon: '/leaf.svg',
    showTitleIcon: true,
  },
  // 示例建站时间。部署前替换为自己的时间或删除 siteInfo。
  siteInfo: { since: '2026-01-01T00:00:00+08:00' },
  // 自选项目。也可以将 items 换成 github: '你的用户名'，构建时更新。
  projects: {
    items: [
      { name: '湖畔手记', label: '湖畔手记', url: '/posts/', icon: 'book' },
      { name: '订阅更新', label: '订阅更新', url: '/rss.xml', icon: 'beacon' },
    ],
  },
  profile: {
    name: '湖畔旅人',
    avatar: '/leaf.svg',
    bio: '写一点读书笔记，偶尔沿湖散步。欢迎来坐坐。',
    links: [{ name: '写信给我', url: 'mailto:hello@example.org' }],
  },
  letter: { url: '/posts/friend-guide/' },
  navigation: { rss: '/rss.xml', links: [{ name: '文章目录', url: '/posts/' }] },
  posts: { perPage: 6, shelfSize: 8, historyLimit: 30 },
  // 组件目录自动发现。例：features: { cat: false }，components: { pot: { offset: [5, 0] } }
  features: {},
  components: {},
  scene: {
    // 可固定为 'valley'、'cherry'、'snow'、'coast'，或用数组限定随机范围。
    window: 'random',
    lighting: 'auto',
    parallax: true,
    // pins: ['shelf', 'book', 'map', 'projects'],
    labels: { book: '新帖' },
  },
  // 填写可访问的 JSON 歌单接口后显示唱片机。
  music: {
    // api: 'https://example.org/api/playlist',
    // fields: { list: 'data.songs', title: 'name', artist: 'artist.name', src: 'url' },
    volume: 0.4,
    loop: true,
  },
  friends: [
    {
      name: '示例小屋',
      link: 'https://example.org/',
      avatar: '/leaf.svg',
      description: '第一位来访的朋友。',
    },
  ],
} satisfies CraftConfig;
