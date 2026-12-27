import type { CraftConfig } from './src/craft/config.ts';

export const avatar = '/images/avatar-pixel.png';
export const summary = '不要给我说原理，直接给我代码';

export const author = 'Thou';
export const contact = {
  home: 'https://i.txgde.space/',
  github: 'https://github.com/txgde-space',
  email: 'mailto:tongxuguang23@icloud.com',
};

// 保留旧分页链接的文章范围，与书中每页的行数分开设置。
export const legacyPageSize = 10;
if (!Number.isSafeInteger(legacyPageSize) || legacyPageSize < 1)
  throw Error('legacyPageSize 需要正整数');

export default {
  seo: { image: '/share.png', verification: { google: '', bing: '', baidu: '' } },
  site: {
    title: "Thou's Craft",
    url: 'https://blog.txgde.space',
    description: summary,
    lang: 'zh-CN',
    favicon: '/images/avatar-pixel-64.png',
    showTitleIcon: false,
  },
  projects: {
    github: 'txgde-space',
    limit: 8,
    interval: 6,
    // 将 fallback 改为 items 即可固定展示内容和顺序，跳过 GitHub 请求。
    fallback: [
      {
        name: 'txgde_space_blog',
        label: '博客源码',
        icon: 'book',
        url: 'https://github.com/txgde-space/txgde_space_blog',
        description: '个人博客的文章和站点源码。',
      },
      {
        name: 'Aquasim-visual-web',
        label: '水下仿真',
        icon: 'prism',
        url: 'https://github.com/txgde-space/Aquasim-visual-web',
        description: 'Aqua-Sim / ns-3 水声网络仿真的可视化与回放。',
      },
      {
        name: 'serial_debug_tool',
        label: '串口调试',
        icon: 'circuit',
        url: 'https://github.com/txgde-space/serial_debug_tool',
        description: '用 SwiftUI 和 AppKit 编写的 macOS 串口调试工具。',
      },
      {
        name: 'aqua-sim-ng',
        label: '水声网络',
        icon: 'beacon',
        url: 'https://github.com/txgde-space/aqua-sim-ng',
        description: '基于 ns-3 的 Aqua-Sim 水声网络仿真模块。',
      },
      {
        name: 'GPS_Time_Sync',
        label: '卫星校时',
        icon: 'clock',
        url: 'https://github.com/txgde-space/GPS_Time_Sync',
        description: '利用 GPS 时间进行时钟同步。',
      },
    ],
  },
  siteInfo: {
    since: '2021-10-17T11:45:14+08:00',
  },
  // 留空沿用内置配色。day / night 支持 paper、ink、accent 和书房叠色 tint。
  appearance: {}, // 例 { fontFamily: 'system-ui, sans-serif', day: { paper: '#ffedc4' } }
  animation: { enabled: true, turnSpeed: 1, cameraSpeed: 1 },
  reader: { maxWidth: 1500, maxHeight: 1240, outlineOpen: true, drawerWidth: 820 },
  // 相对 640 × 360 场景的 [右移, 下移]，桌面移动会带动桌上所有物品。
  layout: { shelf: [0, 0], table: [0, 0], book: [0, 0], map: [0, 0], letter: [0, 0] },
  i18n: {}, // 自动发现 src/craft/locales/*/index.ts，也可指定 languages: ['zh-CN', 'en']
  analytics: { vercount: true, scripts: [] },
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
    records: [
      { name: '豫ICP备20024242号-3', url: 'https://beian.miit.gov.cn/' },
      {
        name: '豫公网安备41010302002807号',
        url: 'https://beian.mps.gov.cn/#/query/webSearch?code=41010302002807',
      },
    ],
  },
  profile: {
    name: author,
    avatar: '/images/avatar-pixel-224.png',
    bio: summary,
    links: [
      { name: '个人主页', url: contact.home, inBar: false },
      { name: 'GitHub', url: contact.github },
      { name: '发邮件', url: contact.email },
    ],
  },
  letter: { url: '/friends/' },
  navigation: {
    rss: '/rss.xml',
    links: [{ name: '文章目录', url: '/posts/' }, { name: '关于本站', url: '/about/' }],
  },
  posts: { perPage: 6, shelfSize: 8, historyLimit: 30 },
  // 组件目录自动发现。例：features: { cat: false }，components: { pot: { offset: [5, 0] } }
  features: {},
  components: {
    compass: { settings: { showLinks: false } }, // 只控制「关于我」中的链接
    tilt: { settings: { defaultOn: true } }, // 首次访问的默认值，读者可通过手机图标切换
  },
  scene: {
    // 可固定为 'valley'、'cherry'、'snow'、'coast'，或用数组限定随机范围。
    window: 'random',
    lighting: 'day',
    parallax: true, // 鼠标与手机倾斜视差。仅关闭手机倾斜可用 features: { tilt: false }
    mobileLandscape: true, // 手机竖持时将书房横向显示，设为 false 跟随设备方向
    // pins: ['shelf', 'map', 'book', 'projects'],
  },
  // 填写可访问的 JSON 歌单接口后显示唱片机。
  music: {
    // api: 'https://example.org/api/playlist',
    // fields: { list: 'data.songs', title: 'name', artist: 'artist.name', src: 'url' },
    volume: 0.4,
    loop: true,
  },
} satisfies CraftConfig;
