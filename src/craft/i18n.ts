// Source copy is the fallback. Only explicitly marked UI elements are translated.
const english: Record<string, string> = {
  EN: '中',
  横屏体验更好: 'Best in landscape',
  '将手机向左转 90°': 'Rotate 90° left',
  倾斜视差: 'Tilt parallax',
  倾斜视差已开启: 'Tilt parallax on',
  倾斜视差已关闭: 'Tilt parallax off',
  '未获得设备方向权限，仍可用双指缩放。': 'Motion access unavailable. Pinch to zoom instead.',
  切换到英文: 'Switch to Chinese',
  '书房需要启用 JavaScript。': 'JavaScript is required to enter the study.',
  正在生成世界: 'Generating world',
  方块书房: 'Block study',
  点窗户切换窗景: 'Click the window to change the view',
  点书架浏览分类和标签: 'Browse categories and tags on the shelves',
  点桌上的书查看最新文章: 'Open the desk book for recent posts',
  点放大镜搜索: 'Use the magnifying glass to search',
  点指南针查看关于我: 'Open the compass for my profile',
  点信封读信: 'Open the envelope to read the letter',
  书房工具: 'Study controls',
  书房快捷栏: 'Shortcuts',
  站点链接: 'Site links',
  回到全景: 'Back to room',
  '↶ 全景': '↶ Room',
  返回列表: 'Back to list',
  目录: 'Contents',
  复制: 'Copy',
  已复制: 'Copied',
  请手动复制: 'Copy manually',
  '图片加载失败，打开原图 ↗': 'Image unavailable. Open original ↗',
  关闭: 'Close',
  藏书索引: 'Book index',
  '返回书目 →': 'Posts →',
  分类: 'Categories',
  标签: 'Tags',
  年份: 'Years',
  索引: 'Index',
  清空足迹: 'Clear history',
  搜索文章: 'Search posts',
  '搜索标题、标签或简介…': 'Search titles, tags or summaries…',
  文章目录翻页: 'Post list pages',
  上一页: 'Previous page',
  下一页: 'Next page',
  文内目录: 'Table of contents',
  文章目录: 'Contents',
  文章正文: 'Post body',
  相邻文章: 'Adjacent posts',
  上一篇: 'Previous',
  下一篇: 'Next',
  文章分类: 'Categories',
  热门标签: 'Top tags',
  年度归档: 'By year',
  完整书目: 'Full index',
  全部分类: 'All categories',
  全部标签: 'All tags',
  全部年份: 'All years',
  分类书架: 'Bookshelf',
  藏书架: 'Bookshelf',
  文章归档: 'Post archive',
  最新文章: 'Latest posts',
  切换窗景: 'Change view',
  切换昼夜: 'Toggle day and night',
  切换到白天: 'Switch to day',
  切换到夜晚: 'Switch to night',
  全屏: 'Fullscreen',
  当前浏览器不支持全屏: 'Fullscreen is unavailable in this browser.',
  '还没有阅读记录。打开文章后会在这里留下足迹。': 'Open a post to start your reading history.',
  '没有匹配的文章。': 'No matching posts.',
  文章: 'Posts',
  分钟阅读: 'min read',
  '暂时没能加载正文。': 'Could not load this post.',
  打开原文: 'Open original post',
  收起目录: 'Hide contents',
  文章开头: 'Start of post',
  本地时间: 'Local time',
  '左右拖动，看看书架和地图': 'Drag sideways to see the shelf and map.',
  海岬灯塔: 'Cape lighthouse',
  樱花溪谷: 'Cherry creek',
  风车湖谷: 'Windmill valley',
  雪松木屋: 'Snowy cabin',
  项目展示框: 'Project frames',
  上一个项目: 'Previous project',
  下一个项目: 'Next project',
  '（新窗口打开）': ' (opens in a new window)',
  项目展示: 'Projects',
  查看全部项目: 'All projects',
  这里还没有地标: 'No landmarks yet',
  回到书房: 'Return to the study',
  地图缩放: 'Map zoom',
  缩小地图: 'Zoom out',
  显示所有友链: 'Show all friends',
  全图: 'Fit',
  放大地图: 'Zoom in',
  站点信息: 'Site info',
  查看详情: 'Details',
  已运行: 'Uptime',
  天: 'days',
  建站于: 'Online since',
  访问量: 'Page views',
  访客数: 'Visitors',
  访问数据仅在正式站显示: 'Traffic statistics are only available on the live site.',
  备案信息: 'Site registration',
  '订阅 RSS ↗': 'Subscribe via RSS ↗',
  关于我: 'About me',
  信封: 'Letter',
  阅读足迹: 'History',
  窗台的小花: 'Windowsill flower',
  '小花睡着了。': 'The flower is asleep.',
  '小花正在晒太阳。': 'The flower is enjoying the sunshine.',
  摸摸猫: 'Pet the cat',
  播放音乐: 'Music',
  网络歌单: 'Online playlist',
  刷新歌单: 'Reload playlist',
  循环: 'Repeat',
  循环开启: 'Repeat on',
  循环关闭: 'Repeat off',
  '无法播放这张唱片，请检查音频地址和格式。': 'Cannot play this track. Check the audio URL and format.',
  '正在取回歌单…': 'Loading playlist…',
  '歌单里没有可播放的曲目，请检查接口字段。': 'No playable tracks. Check the playlist fields.',
  '歌单加载失败，请检查网络或接口后刷新。':
    'Could not load the playlist. Check the connection and try again.',
  '这张唱片无法载入，请换一首试试。': 'Could not load this track. Try another.',
};
export const isEnglish = (lang: string) => /^en(-|$)/i.test(lang);
export function translate(source: string, lang: string) {
  if (!isEnglish(lang)) return source;
  return Object.hasOwn(english, source) ? english[source] : source;
}
let current = 'zh-CN';
export const inEnglish = () => isEnglish(current);
export const t = (source: string) => translate(source, current);
export const postCount = (count: number) =>
  count + (inEnglish() ? (count === 1 ? ' post' : ' posts') : ' 篇');
export const daysUp = (days: number) =>
  inEnglish() ? days + (days === 1 ? ' day' : ' days') : '已运行 ' + days + ' 天';

// Capture the original nodes once so translations never replace icons or user content.
export function bindLanguage(document: Document) {
  const updates: (() => void)[] = [];
  for (const el of document.querySelectorAll<HTMLElement>('[data-i18n]')) {
    if (el.closest('.prose')) continue;
    for (const node of el.childNodes) {
      const source = node.textContent?.trim();
      if (node.nodeType !== 3 || !source) continue;
      const original = node.textContent!;
      updates.push(() => {
        node.textContent = original.replace(source, () => t(source));
      });
    }
    for (const name of ['aria-label', 'title', 'placeholder']) {
      const source = el.getAttribute(name);
      if (!source) continue;
      updates.push(() => {
        const label = source.replace(/（新窗口打开）$/, '');
        const suffix = source.slice(label.length);
        const parts = label.split(' · ');
        if (el.id === 'world')
          parts[0] = label
            .split('，')
            .map(t)
            .join(inEnglish() ? '. ' : '，');
        else if (el.closest('.shelf-signs'))
          parts[0] = (inEnglish() ? 'Focus on ' : '聚焦') + t(label.slice(2));
        else if (!suffix) parts[0] = t(parts[0]);
        el.setAttribute(name, parts.join(' · ') + t(suffix));
      });
    }
  }
  return (lang: string) => {
    current = lang;
    document.documentElement.lang = lang;
    for (const update of updates) update();
  };
}
