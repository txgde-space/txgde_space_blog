import type { CraftConfig } from './src/craft/config.ts';

// Advanced options live in config/*.ts.
export default {
  site: {
    title: "Thou's Craft",
    url: 'https://blog.txgde.space',
    description: '不要给我说原理，直接给我代码',
    favicon: '/images/avatar-pixel-64.png',
    logo: false,
  },

  i18n: { defaultLocale: 'zh-CN' }, // languages: ['zh-CN', 'en']

  siteInfo: {
    since: '2021-10-17T11:45:14+08:00',
  },

  analytics: { vercount: true, scripts: [] },

  profile: {
    name: 'Thou',
    avatar: '/images/avatar-pixel-224.png',
    // 省略 bio 时沿用 site.description。links 只出现在“关于我”面板。
    links: [],
  },

  navigation: [
    { name: 'GitHub', icon: 'ore', url: 'https://github.com/txgde-space' },
    { name: '发邮件', icon: 'letter', url: 'mailto:tongxuguang23@icloud.com' },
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
    records: [
      { name: '豫ICP备20024242号-3', url: 'https://beian.miit.gov.cn/' },
      {
        name: '豫公网安备41010302002807号',
        url: 'https://beian.mps.gov.cn/#/query/webSearch?code=41010302002807',
      },
    ],
  },

  posts: { perPage: 6, shelfSize: 8, historyLimit: 30 },

  license: {
    enable: true,
    name: 'CC BY-NC-SA 4.0',
    url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
  },

  projects: {
    github: 'txgde-space',
    limit: 8,
    interval: 6,
    // 将 fallback 改为 items 即可固定展示内容和顺序，跳过 GitHub 请求。
    fallback: [
      {
        name: 'txgde_space_blog',
        shortName: '博客源码',
        icon: 'book',
        url: 'https://github.com/txgde-space/txgde_space_blog',
        description: '个人博客的文章和站点源码。',
      },
      {
        name: 'Aquasim-visual-web',
        shortName: '水下仿真',
        icon: 'prism',
        url: 'https://github.com/txgde-space/Aquasim-visual-web',
        description: 'Aqua-Sim / ns-3 水声网络仿真的可视化与回放。',
      },
      {
        name: 'serial_debug_tool',
        shortName: '串口调试',
        icon: 'circuit',
        url: 'https://github.com/txgde-space/serial_debug_tool',
        description: '用 SwiftUI 和 AppKit 编写的 macOS 串口调试工具。',
      },
      {
        name: 'aqua-sim-ng',
        shortName: '水声网络',
        icon: 'beacon',
        url: 'https://github.com/txgde-space/aqua-sim-ng',
        description: '基于 ns-3 的 Aqua-Sim 水声网络仿真模块。',
      },
      {
        name: 'GPS_Time_Sync',
        shortName: '卫星校时',
        icon: 'clock',
        url: 'https://github.com/txgde-space/GPS_Time_Sync',
        description: '利用 GPS 时间进行时钟同步。',
      },
    ],
  },

  friends: [
    {
      name: 'Sigma的博客',
      url: 'https://s1gma0.github.io/',
      avatar: '/images/sigma.jpeg',
      description: '喜欢二次猿のSigma男人！',
    },
    {
      name: '拓式集团（TUSHER）',
      url: 'https://tusher.cn/',
      avatar:
        'https://weavatar.com/avatar/6b30773b070481e6edcbd0ed3b82e8bd31b92b17fc23e4513437d4e211bd9010',
      description: '集团老板吗😱&圣雄肝帝',
    },
  ],

  letter: { url: '/friends/' },

  music: {
    // api: 'https://example.org/api/playlist',
    // fields: { list: 'data.songs', title: 'name', artist: 'artist.name', src: 'url' },
    volume: 0.4,
    loop: true,
  },

  features: {},

  seo: { image: '/share.png', verification: { google: '', bing: '', baidu: '' } },
} satisfies CraftConfig;
