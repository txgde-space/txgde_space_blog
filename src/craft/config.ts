export const tools = {
  shelf: ['书架', '按分类或标签找文章'],
  archive: ['归档', '按年份浏览旧文章'],
  book: ['新帖', '翻开最新文章目录'],
  map: ['友链', '去地图上的朋友家'],
  compass: ['随机', '用指南针抽一篇文章'],
  clock: ['足迹', '查看最近读过的文章'],
  letter: ['关于', '拆开站长来信，查看联系方式与订阅'],
  search: ['搜索', '用桌上的放大镜或按 / 搜索文章'],
  music: ['唱片', '打开唱片机，播放网络歌单'],
} as const;
export type Tool = keyof typeof tools;
type Link = {
  name: string;
  url: string;
  icon?: 'portal' | 'ore' | 'beacon' | 'letter' | 'book' | 'block';
};
export type Track = { title: string; src: string; artist?: string };
export type Friend = { name: string; link: string; avatar?: string; description?: string };
export type CraftConfig = {
  site: { title: string; url: string; description?: string; lang?: string; favicon?: string };
  profile?: { name: string; avatar?: string; bio?: string; links?: Link[] };
  navigation?: { home?: string; exchange?: string; rss?: string; links?: Link[] };
  posts?: { perPage?: number; shelfSize?: number; historyLimit?: number };
  features?: Partial<Record<Tool, boolean>>;
  scene?: {
    lighting?: 'day' | 'night' | 'auto';
    parallax?: boolean;
    pins?: Tool[];
    hotbar?: Tool[];
    linkBar?: Link[];
    labels?: Partial<Record<Tool, string>>;
  };
  music?: {
    api?: string;
    fields?: Partial<Record<'list' | 'title' | 'artist' | 'src', string>>;
    volume?: number;
    loop?: boolean;
  };
  friends?: Friend[];
};
export function safeURL(value: string, contact = false) {
  if (
    !value ||
    /[\u0000-\u001f\\]/.test(value) ||
    value.startsWith('//') ||
    !(value.startsWith('/') || /^https?:\/\//i.test(value) || (contact && /^mailto:/i.test(value)))
  )
    throw new Error('无效链接 ' + value + '，请使用 / 开头的站内路径或完整网址');
  new URL(value, 'https://example.org');
  return value;
}
export function defineCraftConfig(input: CraftConfig) {
  const { site, profile, scene, posts, music, navigation } = input;
  if (!site.title.trim() || new URL(safeURL(site.url)).pathname !== '/')
    throw Error('请填写站点标题和根域名');
  const number = (value: number, min: number, max: number, field: string) => {
    if (!Number.isFinite(value) || value < min || value > max || (max > 1 && !Number.isInteger(value)))
      throw Error(field + ' 超出范围 ' + min + '–' + max);
    return value;
  };
  if (input.scene?.lighting && !['day', 'night', 'auto'].includes(input.scene.lighting))
    throw Error('scene.lighting 无效');
  for (const url of [
    site.favicon,
    profile?.avatar,
    navigation?.home,
    navigation?.exchange,
    navigation?.rss,
  ])
    if (url) safeURL(url);
  for (const item of [
    ...(profile?.links ?? []),
    ...(navigation?.links ?? []),
    ...(scene?.linkBar ?? []),
  ])
    safeURL(item.url, true);
  const defaultLinks: Link[] = [
    ...(profile?.links ?? []),
    ...(navigation?.rss ? [{ name: 'RSS', url: navigation.rss, icon: 'beacon' } as const] : []),
  ];
  const linkBar = (scene?.linkBar ?? defaultLinks).map((link) => ({
    ...link,
    icon:
      link.icon ??
      (link.url.startsWith('mailto:')
        ? 'letter'
        : /^https?:\/\/github\.com\//i.test(link.url)
          ? 'ore'
          : 'portal'),
  }));
  const api = music?.api?.trim();
  if (api) safeURL(api);
  const actions = Object.keys(tools) as Tool[];
  const enabled = actions.filter((id) => input.features?.[id] !== false && (id !== 'music' || !!api));
  function select(ids: Tool[]) {
    if (ids.some((id) => !actions.includes(id)) || new Set(ids).size !== ids.length)
      throw new Error('快捷栏或标牌有重复或未知道具');
    return ids
      .filter((id) => enabled.includes(id))
      .map((id) => ({ id, label: scene?.labels?.[id] ?? tools[id][0], hint: tools[id][1] }));
  }
  return {
    site: { lang: 'zh-CN', ...site },
    profile,
    navigation: navigation ?? {},
    friends: input.friends ?? [],
    enabled,
    hotbar: select(scene?.hotbar ?? []),
    linkBar: scene?.hotbar !== undefined ? [] : linkBar,
    pins: select(scene?.pins ?? ['shelf', 'map', 'book']).map((item) => ({
      ...item,
      label:
        scene?.labels?.[item.id] ??
        {
          shelf: '藏书架',
          map: '友人地图',
          book: '最新文章',
          search: '放大镜',
          music: '唱片机',
          compass: '指南针',
          clock: '阅读足迹',
          letter: '站长来信',
          archive: '年度归档',
        }[item.id],
    })),
    menu: select(actions),
    options: {
      perPage: number(posts?.perPage ?? 6, 1, 30, 'posts.perPage'),
      shelfSize: number(posts?.shelfSize ?? 8, 1, 8, 'posts.shelfSize'),
      historyLimit: number(posts?.historyLimit ?? 30, 1, 500, 'posts.historyLimit'),
      lighting: scene?.lighting ?? 'day',
      parallax: scene?.parallax ?? true,
      enabled,
      music: {
        api: enabled.includes('music') ? api : undefined,
        fields: music?.fields ?? {},
        volume: number(music?.volume ?? 0.4, 0, 1, 'music.volume'),
        loop: music?.loop ?? true,
      },
    },
  };
}
export type Theme = ReturnType<typeof defineCraftConfig>;
