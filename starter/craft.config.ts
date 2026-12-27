import type { CraftConfig } from './src/craft/config.ts';

export default {
  seo: { image: '/share.png', verification: { google: '', bing: '', baidu: '' } },
  site: {
    title: 'AstroCraft',
    url: 'https://example.org',
    description: '基于 Astro 构建的像素风个人博客。',
    lang: 'zh-CN',
    favicon: '/leaf.svg',
    showTitleIcon: true,
  },
  // 示例建站时间，部署前请替换为实际时间或移除 siteInfo
  siteInfo: { since: '2026-01-01T00:00:00+08:00' },
  // 留空沿用内置配色。day / night 支持 paper、ink、accent 和书房叠色 tint。
  appearance: {}, // 例 { fontFamily: 'system-ui, sans-serif', day: { paper: '#ffedc4' } }
  animation: { enabled: true, turnSpeed: 1, cameraSpeed: 1 },
  reader: { maxWidth: 1500, maxHeight: 1240, outlineOpen: true, drawerWidth: 820 },
  // 相对 640 × 360 场景的 [右移, 下移]，桌面移动会带动桌上所有物品。
  layout: { shelf: [0, 0], table: [0, 0], book: [0, 0], map: [0, 0], letter: [0, 0] },
  i18n: {}, // 自动发现 src/craft/locales/*/index.ts，也可指定 languages: ['zh-CN', 'en']
  analytics: { vercount: false, scripts: [] },
  footer: {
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
  // 手动指定展示项目；也可改为 github: '你的用户名' 在构建时拉取公开仓库
  projects: {
    items: [
      { name: '文章归档', label: '文章归档', url: '/posts/', icon: 'book' },
      { name: 'RSS 订阅', label: '订阅更新', url: '/rss.xml', icon: 'beacon' },
    ],
  },
  profile: {
    name: 'Site Author',
    avatar: '/leaf.svg',
    bio: '记录开发笔记、阅读摘录与日常思考。',
    links: [{ name: '邮件联系', url: 'mailto:hello@example.org' }],
  },
  letter: { url: '/posts/friend-guide/' },
  navigation: { rss: '/rss.xml', links: [{ name: '文章目录', url: '/posts/' }] },
  posts: { perPage: 6, shelfSize: 8, historyLimit: 30 },
  // 组件目录自动发现，例如 features: { cat: false }，components: { pot: { offset: [5, 0] } }
  features: {},
  components: {
    compass: { settings: { showLinks: false } }, // 只控制「关于我」中的链接
    tilt: { settings: { defaultOn: true } }, // 首次访问的默认值，读者可通过手机图标切换
  },
  scene: {
    // 可固定为 'valley' | 'cherry' | 'snow' | 'coast'，或传入数组限定随机范围
    window: 'random',
    lighting: 'auto',
    parallax: true, // 鼠标与手机倾斜视差。仅关闭手机倾斜可用 features: { tilt: false }
    mobileLandscape: true, // 手机竖持时将书房横向显示，设为 false 跟随设备方向
    // pins: ['shelf', 'book', 'map', 'projects'],
    // labels: { book: '新帖' }, // 自定义标签会保留原文
  },
  // 填入浏览器可访问的 JSON 歌单接口后，桌面将显示唱片机
  music: {
    // api: 'https://example.org/api/playlist',
    // fields: { list: 'data.songs', title: 'name', artist: 'artist.name', src: 'url' },
    volume: 0.4,
    loop: true,
  },
  friends: [
    {
      name: '示例站点',
      link: 'https://example.org/',
      avatar: '/leaf.svg',
      description: '示例友链条目，可在 craft.config.ts 中修改。',
    },
  ],
} satisfies CraftConfig;
