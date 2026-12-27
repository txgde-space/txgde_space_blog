import { preferences, tracking, type Preferences } from './preferences';
import { languagePool } from './i18n';
import { windowPool, type WindowChoice } from './scenery/index.ts';
import type { Projects } from './projects';
import { components } from './components/index';
import type { ComponentOptions } from './component';
export type Tool = string;
type Link = {
  name: string;
  url: string;
  inBar?: boolean;
  icon?: 'portal' | 'ore' | 'beacon' | 'letter' | 'book' | 'block';
};
export type Track = { title: string; src: string; artist?: string };
export type Friend = { name: string; link: string; avatar?: string; description?: string };
export type CraftConfig = Preferences & {
  site: {
    title: string;
    url: string;
    description?: string;
    lang?: string;
    favicon?: string;
    showTitleIcon?: boolean;
  };
  seo?: {
    image?: string;
    verification?: { google?: string; bing?: string; baidu?: string };
  };
  projects?: Projects;
  siteInfo?: {
    since?: string;
    counter?: 'vercount';
    /** @deprecated Use footer.records. */
    records?: Link[];
  };
  footer?: {
    copyright?: string;
    records?: Link[];
    links?: Link[];
    poweredBy?: Link[];
  };
  profile?: { name: string; avatar?: string; bio?: string; links?: Link[] };
  navigation?: { rss?: string; links?: Link[] };
  letter?: { url: string; label?: string };
  posts?: { perPage?: number; shelfSize?: number; historyLimit?: number };
  features?: Record<Tool, boolean>;
  components?: Record<Tool, ComponentOptions>;
  scene?: {
    window?: WindowChoice;
    lighting?: 'day' | 'night' | 'auto';
    loading?: boolean;
    mobileLandscape?: boolean;
    parallax?: boolean;
    pins?: Tool[];
    toolbar?: Tool[];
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
  if (site.showTitleIcon !== undefined && typeof site.showTitleIcon !== 'boolean')
    throw Error('site.showTitleIcon 需要布尔值');
  if (scene?.mobileLandscape !== undefined && typeof scene.mobileLandscape !== 'boolean')
    throw Error('scene.mobileLandscape 需要布尔值');
  const number = (value: number, min: number, max: number, field: string) => {
    if (!Number.isFinite(value) || value < min || value > max || (max > 1 && !Number.isInteger(value)))
      throw Error(field + ' 超出范围 ' + min + '–' + max);
    return value;
  };
  if (input.scene?.lighting && !['day', 'night', 'auto'].includes(input.scene.lighting))
    throw Error('scene.lighting 无效');
  const seo = input.seo ?? {};
  if (seo.image) safeURL(seo.image);
  for (const value of Object.values(seo.verification ?? {})) {
    if (typeof value !== 'string' || /[<>"'\s]/.test(value))
      throw Error('seo.verification 只填写验证标签的 content 值');
  }
  for (const url of [site.favicon, profile?.avatar, navigation?.rss]) if (url) safeURL(url);
  for (const item of [
    ...(profile?.links ?? []),
    ...(navigation?.links ?? []),
    ...(scene?.linkBar ?? []),
  ])
    safeURL(item.url, true);
  const copyright = input.footer?.copyright ?? '© {year} {author}. All Rights Reserved.';
  if (typeof copyright !== 'string') throw Error('footer.copyright 需要字符串');
  const footer = {
    copyright: copyright.replace(/\{(year|author)\}/g, (_, key) =>
      key === 'year' ? String(new Date().getFullYear()) : profile?.name || site.title,
    ),
    records: input.footer?.records ?? input.siteInfo?.records ?? [],
    links: input.footer?.links ?? [
      ...(navigation?.rss ? [{ name: 'RSS', url: navigation.rss }] : []),
      { name: 'Sitemap', url: '/sitemap.xml' },
    ],
    poweredBy: input.footer?.poweredBy ?? [
      { name: 'Astro', url: 'https://astro.build/' },
      { name: 'AstroCraft', url: 'https://github.com/txgde-space/astro-craft' },
    ],
  };
  for (const key of ['records', 'links', 'poweredBy'] as const) {
    if (!Array.isArray(footer[key])) throw Error('footer.' + key + ' 需要链接数组');
    for (const link of footer[key]) {
      if (!link?.name?.trim() || typeof link.url !== 'string')
        throw Error('footer.' + key + ' 需要链接名称和地址');
      safeURL(link.url);
    }
  }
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
  const letter = input.letter && {
    url: input.letter.url,
    label: scene?.labels?.letter ?? input.letter.label,
  };
  if (letter && (!safeURL(letter.url).startsWith('/') || /[?#]/.test(letter.url)))
    throw Error('letter.url 请填写站内文章路径，如 /posts/welcome/');
  const api = music?.api?.trim();
  if (api) safeURL(api);
  const { motion, reading, style, layout } = preferences(input);
  const languages = languagePool(site.lang ?? 'zh-CN', input.i18n?.languages);
  const analytics = tracking(input.analytics, input.siteInfo?.counter === 'vercount');
  const actions = Object.keys(components);
  const overrides = input.components ?? {};
  for (const [id, opts] of Object.entries(overrides)) {
    const item = components[id];
    if (!item) continue;
    if (!opts || typeof opts !== 'object' || Array.isArray(opts)) throw Error('组件配置需要对象：' + id);
    if (
      opts.offset !== undefined &&
      (item.fixed ||
        !item.draw ||
        !Array.isArray(opts.offset) ||
        opts.offset.length !== 2 ||
        !opts.offset.every(Number.isFinite))
    )
      throw Error('组件不能移动或 offset 无效：' + id);
    if (opts.order !== undefined && (!item.draw || !Number.isFinite(opts.order)))
      throw Error('组件 order 无效：' + id);
    if (
      opts.settings !== undefined &&
      (!opts.settings || typeof opts.settings !== 'object' || Array.isArray(opts.settings))
    )
      throw Error('组件 settings 无效：' + id);
  }
  const enabled = actions.filter(
    (id) => input.features?.[id] !== false && (components[id].available?.(input) ?? true),
  );
  for (const id of enabled) components[id].validate?.(overrides[id]?.settings ?? {});
  const active = Object.fromEntries(enabled.map((id) => [id, overrides[id] ?? {}]));
  const labels = Object.fromEntries(
    actions.map((id) => [id, scene?.labels?.[id] ?? components[id].label]),
  );
  const defaults = (type: 'toolbar' | 'pin') =>
    enabled
      .filter((id) => components[id][type] !== undefined)
      .sort((a, b) => components[a][type]! - components[b][type]!);
  function select(ids: Tool[]) {
    if (new Set(ids).size !== ids.length) throw Error('快捷栏或标牌有重复道具');
    return ids
      .filter((id) => enabled.includes(id) && !components[id].decorative)
      .map((id) => ({
        id,
        label: labels[id],
        icon: components[id].icon ?? id,
      }));
  }
  return {
    seo,
    style,
    analytics,
    site: { lang: 'zh-CN', showTitleIcon: true, ...site },
    profile,
    siteInfo: input.siteInfo,
    footer,
    projects: input.projects,
    navigation: navigation ?? {},
    friends: input.friends ?? [],
    enabled,
    letter: enabled.includes('letter') ? letter : undefined,
    loading: scene?.loading ?? true,
    hotbar: select(scene?.hotbar ?? []),
    linkBar: scene?.hotbar !== undefined ? [] : linkBar,
    toolbar: select(scene?.toolbar ?? defaults('toolbar')),
    pins: select(scene?.pins ?? defaults('pin')).map((item) => ({
      ...item,
      label: scene?.labels?.[item.id] ?? components[item.id].pinLabel ?? item.label,
    })),
    options: {
      animation: motion,
      reader: reading,
      layout,
      languages,
      labels,
      customLabels: Object.keys(scene?.labels ?? {}),
      components: active,
      started: start ? Date.parse(start) : undefined,
      perPage: number(posts?.perPage ?? 6, 1, 30, 'posts.perPage'),
      shelfSize: number(posts?.shelfSize ?? 8, 1, 8, 'posts.shelfSize'),
      historyLimit: number(posts?.historyLimit ?? 30, 1, 500, 'posts.historyLimit'),
      windows: windowPool(scene?.window),
      lighting: scene?.lighting ?? 'day',
      parallax: scene?.parallax ?? true,
      mobileLandscape: scene?.mobileLandscape ?? true,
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
