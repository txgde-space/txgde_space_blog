import { defineCraftConfig } from './src/craft/config.ts';

export default defineCraftConfig({
  site: {
    title: "Thou's Craft",
    url: 'https://blog.txgde.space',
    description: '在方块书房里翻开 Thou 的技术笔记，按分类找书、收进宝箱，或从地图去朋友家串门。',
    lang: 'zh-CN',
    favicon: '/cat.svg',
  },
  profile: {
    name: 'Thou',
    avatar: '/images/avatar.svg',
    bio: '记录编程、计算机系统、网络模拟与日常折腾。',
    links: [
      { name: '个人主页', url: 'https://i.txgde.space/' },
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
  features: { music: true, clock: true, compass: true, letter: true, chest: true, map: true },
  scene: {
    lighting: 'day',
    parallax: true,
    hotbar: ['shelf', 'archive', 'book', 'map', 'chest', 'compass', 'clock', 'letter', 'music'],
    pins: ['shelf', 'map', 'chest', 'book'],
  },
  // 填写可访问的 JSON 歌单接口后显示唱片机。
  music: {
    // api: 'https://example.org/api/playlist',
    // fields: { list: 'data.songs', title: 'name', artist: 'artist.name', src: 'url' },
    volume: 0.4,
    loop: true,
  },
});
