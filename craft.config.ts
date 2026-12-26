import { defineCraftConfig } from './src/craft/config.ts';

export default defineCraftConfig({
  site: {
    title: "Thou's Craft",
    url: 'https://blog.txgde.space',
    description: '在方块书房里翻开 Thou 的技术笔记，按分类找书，或从地图去朋友家串门。',
    lang: 'zh-CN',
    favicon: '/cat.svg',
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
    avatar: '/images/avatar.svg',
    bio: '记录编程、计算机系统、网络模拟与日常折腾。',
    links: [
      { name: '个人主页', url: 'https://i.txgde.space/', inBar: false },
      { name: 'GitHub', url: 'https://github.com/txgde-space' },
      { name: '发邮件', url: 'mailto:tongxuguang23@icloud.com' },
    ],
  },
  navigation: {
    home: '/',
    exchange: '/friends/',
    rss: '/rss.xml',
    links: [{ name: '关于本站', url: '/about/' }],
  },
  posts: { perPage: 6, shelfSize: 8, historyLimit: 30 },
  features: { search: true, music: true, clock: true, compass: true, letter: true, map: true },
  scene: {
    lighting: 'day',
    parallax: true,
    pins: ['shelf', 'map', 'book'],
  },
  // 填写可访问的 JSON 歌单接口后显示唱片机。
  music: {
    // api: 'https://example.org/api/playlist',
    // fields: { list: 'data.songs', title: 'name', artist: 'artist.name', src: 'url' },
    volume: 0.4,
    loop: true,
  },
});
