import { defineCraftConfig } from './src/craft/config.ts';

export const avatar = '/images/avatar-pixel.png';
export const summary = '不要给我说原理，直接给我代码';

export default defineCraftConfig({
  site: {
    title: "Thou's Craft",
    url: 'https://blog.txgde.space',
    description: summary,
    lang: 'zh-CN',
    favicon: avatar,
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
    counter: 'vercount',
    records: [
      { name: '豫ICP备20024242号-3', url: 'https://beian.miit.gov.cn/' },
      {
        name: '豫公网安备41010302002807号',
        url: 'https://beian.mps.gov.cn/#/query/webSearch?code=41010302002807',
      },
    ],
  },
  profile: {
    name: 'Thou',
    avatar,
    bio: summary,
    links: [
      { name: '个人主页', url: 'https://i.txgde.space/', inBar: false },
      { name: 'GitHub', url: 'https://github.com/txgde-space' },
      { name: '发邮件', url: 'mailto:tongxuguang23@icloud.com' },
    ],
  },
  letter: { url: '/friends/' },
  navigation: {
    rss: '/rss.xml',
    links: [{ name: '关于本站', url: '/about/' }],
  },
  posts: { perPage: 6, shelfSize: 8, historyLimit: 30 },
  features: { search: true, music: true, clock: true, compass: true, letter: true, map: true },
  scene: {
    lighting: 'day',
    parallax: true,
    pins: ['shelf', 'map', 'book', 'projects'],
  },
  // 填写可访问的 JSON 歌单接口后显示唱片机。
  music: {
    // api: 'https://example.org/api/playlist',
    // fields: { list: 'data.songs', title: 'name', artist: 'artist.name', src: 'url' },
    volume: 0.4,
    loop: true,
  },
});
