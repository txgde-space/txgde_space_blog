import type { Projects } from './projects';
export const tools = {
  shelf: '书架',
  projects: '项目展示',
  archive: '归档',
  book: '新帖',
  map: '友链',
  compass: '随机阅读',
  clock: '阅读足迹',
  letter: '关于我',
  notice: '站点信息',
  search: '搜索文章',
  music: '唱片',
} as const;
export type Tool = keyof typeof tools;
type Link = {
  name: string;
  url: string;
  inBar?: boolean;
  icon?: 'portal' | 'ore' | 'beacon' | 'letter' | 'book' | 'block';
};
export type Track = { title: string; src: string; artist?: string };
export type Friend = { name: string; link: string; avatar?: string; description?: string };
type ExchangeMail = { email: string; subject?: string; body?: string };
export type CraftConfig = {
  site: { title: string; url: string; description?: string; lang?: string; favicon?: string };
  projects?: Projects;
  siteInfo?: { since?: string; records?: Link[]; counter?: 'vercount' };
  profile?: { name: string; avatar?: string; bio?: string; links?: Link[] };
  navigation?: { exchange?: string | ExchangeMail; rss?: string; links?: Link[] };
  posts?: { perPage?: number; shelfSize?: number; historyLimit?: number };
  features?: Partial<Record<Tool, boolean>>;
  scene?: {
    lighting?: 'day' | 'night' | 'auto';
    loading?: boolean;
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
function exchangeLink(value: string | ExchangeMail | undefined, owner?: string) {
  if (!value) return undefined;
  if (typeof value === 'string') return safeURL(value, true);
  const { email, subject = '友链交换申请' } = value;
  if (!/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email) || /[\r\n]/.test(subject))
    throw Error('请检查友链申请邮箱和邮件主题');
  const body =
    value.body ??
    [
      owner ? owner + '，你好！' : '你好！',
      '',
      '我想和你交换友链。',
      '',
      '博客名称：',
      '博客网址：https://',
      '头像链接（选填）：',
      '一句话简介（选填）：',
      '',
      '谢谢！',
    ].join('\n');
  // Encode spaces as %20 and line breaks as CRLF for mail clients.
  return (
    'mailto:' +
    email +
    '?subject=' +
    encodeURIComponent(subject) +
    '&body=' +
    encodeURIComponent(body.replace(/\r\n?|\n/g, '\r\n'))
  );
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
  for (const url of [site.favicon, profile?.avatar, navigation?.rss]) if (url) safeURL(url);
  for (const item of [
    ...(profile?.links ?? []),
    ...(navigation?.links ?? []),
    ...(scene?.linkBar ?? []),
    ...(input.siteInfo?.records ?? []),
  ])
    safeURL(item.url, true);
  const start = input.siteInfo?.since;
  if (
    start !== undefined &&
    (!/(Z|[+-]\d{2}:\d{2})$/.test(start) || !Number.isFinite(Date.parse(start)))
  )
    throw Error('siteInfo.since 需要带时区的 ISO 日期时间');
  const defaultLinks: Link[] = [
    ...(profile?.links ?? []).filter((item) => item.inBar !== false),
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
  const mapLabel = scene?.labels?.map ?? 'Steves & Alexs';
  const actions = Object.keys(tools) as Tool[];
  const enabled = actions.filter(
    (id) =>
      input.features?.[id] !== false &&
      (id !== 'music' || !!api) &&
      (id !== 'notice' || !!input.siteInfo) &&
      (id !== 'projects' || !!(input.projects?.items?.length ?? input.projects?.github)),
  );
  function select(ids: Tool[]) {
    if (ids.some((id) => !actions.includes(id)) || new Set(ids).size !== ids.length)
      throw new Error('快捷栏或标牌有重复或未知道具');
    return ids
      .filter((id) => enabled.includes(id))
      .map((id) => ({ id, label: scene?.labels?.[id] ?? tools[id] }));
  }
  return {
    site: { lang: 'zh-CN', ...site },
    profile,
    siteInfo: input.siteInfo,
    projects: input.projects,
    navigation: { ...navigation, exchange: exchangeLink(navigation?.exchange, profile?.name) },
    friends: input.friends ?? [],
    enabled,
    loading: scene?.loading ?? true,
    hotbar: select(scene?.hotbar ?? []),
    linkBar: scene?.hotbar !== undefined ? [] : linkBar,
    pins: select(scene?.pins ?? ['shelf', 'map', 'book', 'projects']).map((item) => ({
      ...item,
      label:
        scene?.labels?.[item.id] ??
        {
          shelf: '藏书架',
          projects: '项目展示',
          map: mapLabel,
          book: '最新文章',
          search: '搜索文章',
          music: '播放音乐',
          compass: '随机阅读',
          clock: '阅读足迹',
          letter: '关于我',
          notice: '站点信息',
          archive: '年度归档',
        }[item.id],
    })),
    options: {
      mapLabel,
      started: start ? Date.parse(start) : undefined,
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
