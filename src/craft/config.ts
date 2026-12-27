import { preferences, tracking, type Preferences } from './preferences';
import { languagePool } from './i18n';
import { windowPool, type WindowChoice } from './scenery/index.ts';
import type { Projects } from './projects';
import { components } from './components/index';
import type { ComponentOptions, Label } from './component';
export type Tool = string;
export type Link = { name: string; url: string; label?: Label };
export type NavigationItem = Link & { icon?: string };
export type LicenseConfig = { enable: boolean; name: string; url: string };
export type FooterScript = { src: string; code?: never } | { code: string; src?: never };
export type Track = { title: string; src: string; artist?: string };
export type Friend = Link & { avatar?: string; description?: string };
export type CraftConfig = Pick<Preferences, 'i18n' | 'analytics'> & {
  site: {
    title: string;
    url: string;
    description?: string;
    favicon?: string;
    logo?: boolean | string;
  };
  seo?: {
    image?: string;
    verification?: { google?: string; bing?: string; baidu?: string };
  };
  projects?: Projects;
  siteInfo?: {
    since?: string;
  };
  license?: LicenseConfig;
  footer?: {
    copyright?: string;
    customHtml?: string;
    scripts?: FooterScript[];
    records?: Link[];
    links?: Link[];
    poweredBy?: Link[];
  };
  profile?: { name: string; avatar?: string; bio?: string; links?: Link[] };
  navigation?: NavigationItem[];
  letter?: { url: string; label?: Label };
  posts?: { perPage?: number; shelfSize?: number; historyLimit?: number };
  features?: Record<Tool, boolean>;
  music?: {
    api?: string;
    fields?: Partial<Record<'list' | 'title' | 'artist' | 'src', string>>;
    volume?: number;
    loop?: boolean;
  };
  friends?: Friend[];
};
export type AdvancedConfig = Omit<Preferences, 'i18n' | 'analytics'> & {
  components?: Record<Tool, ComponentOptions>;
  scene?: {
    window?: WindowChoice;
    lighting?: 'day' | 'night' | 'auto';
    loading?: boolean;
    mobileLandscape?: boolean;
    parallax?: boolean;
    pins?: Tool[];
    toolbar?: Tool[];
  };
};
export type ConfigInput = CraftConfig & AdvancedConfig;

export function safeURL(value: string, contact = false) {
  if (
    typeof value !== 'string' ||
    !value ||
    /[\u0000-\u001f\\]/.test(value) ||
    value.startsWith('//') ||
    !(value.startsWith('/') || /^https?:\/\//i.test(value) || (contact && /^mailto:/i.test(value)))
  )
    throw new Error('无效链接 ' + value + '，请使用 / 开头的站内路径或完整网址');
  new URL(value, 'https://example.org');
  return value;
}
export function validateIcon(icon?: string) {
  if (icon === undefined) return;
  if (typeof icon !== 'string') throw Error('icon 需要内置图标名或图片地址');
  if (!/^(book|prism|circuit|clock|block|compass|beacon|ore|portal|letter)$/.test(icon)) safeURL(icon);
}

function checkLabel(label: unknown) {
  if (label === undefined || label === false || typeof label === 'string') return;
  if (
    label &&
    typeof label === 'object' &&
    'day' in label &&
    'night' in label &&
    typeof label.day === 'string' &&
    typeof label.night === 'string'
  )
    return;
  throw Error('label 需要字符串、false 或 { day, night }');
}

// Scripts belong to the document, never to a footer cloned by the reader.
function footerScripts(items: FooterScript[], origin: string) {
  if (!Array.isArray(items)) throw Error('footer.scripts 需要数组');
  const seen = new Set<string>();
  return items.filter((item) => {
    let key: string;
    if (
      typeof item?.src === 'string' &&
      item.code === undefined &&
      /^(\/(?!\/)|https:\/\/)/i.test(item.src)
    ) {
      const url = new URL(safeURL(item.src), origin);
      url.hash = '';
      key = url.href;
    } else if (
      typeof item?.code === 'string' &&
      item.src === undefined &&
      item.code.trim() &&
      !/<\/script/i.test(item.code)
    ) {
      key = 'inline:' + item.code.trim();
    } else throw Error('footer.scripts 每项需要 { src }（站内或 HTTPS）或 { code }');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function defineCraftConfig(input: ConfigInput) {
  const { site, profile, scene, posts, music, navigation = [], license } = input;
  if (!site.title.trim() || new URL(safeURL(site.url)).pathname !== '/')
    throw Error('请填写站点标题和根域名');
  if (site.logo !== undefined && typeof site.logo !== 'boolean') {
    if (typeof site.logo !== 'string') throw Error('site.logo 需要布尔值或图片地址');
    safeURL(site.logo);
  }
  if (license) {
    if (typeof license.enable !== 'boolean' || !license.name?.trim())
      throw Error('license 需要 enable 和 name');
    safeURL(license.url);
  }
  if (!Array.isArray(navigation)) throw Error('navigation 需要链接数组');
  const customHtml = input.footer?.customHtml ?? '';
  if (typeof customHtml !== 'string' || /<script\b/i.test(customHtml))
    throw Error('footer.customHtml 只接受 HTML，脚本请放入 footer.scripts');
  for (const field of ['mobileLandscape', 'loading', 'parallax'] as const) {
    if (scene?.[field] !== undefined && typeof scene[field] !== 'boolean')
      throw Error('scene.' + field + ' 需要布尔值');
  }
  for (const [id, flag] of Object.entries(input.features ?? {})) {
    if (typeof flag !== 'boolean') throw Error('features.' + id + ' 需要布尔值');
  }
  if (music?.loop !== undefined && typeof music.loop !== 'boolean') throw Error('music.loop 需要布尔值');
  if (profile && !profile.name?.trim()) throw Error('profile.name 不能为空');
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
  for (const url of [site.favicon, profile?.avatar]) if (url) safeURL(url);
  for (const item of [...(profile?.links ?? []), ...navigation]) {
    if (!item?.name?.trim()) throw Error('链接需要 name');
    safeURL(item.url, true);
    checkLabel(item.label);
  }
  for (const item of navigation) validateIcon(item.icon);
  for (const friend of input.friends ?? []) {
    if (!friend?.name?.trim()) throw Error('friends 需要 name');
    safeURL(friend.url);
    if (friend.avatar) safeURL(friend.avatar);
    checkLabel(friend.label);
  }
  for (const project of [...(input.projects?.items ?? []), ...(input.projects?.fallback ?? [])]) {
    validateIcon(project.icon);
    checkLabel(project.label);
  }
  checkLabel(input.letter?.label);
  const copyright = input.footer?.copyright ?? '© {year} {author}. All Rights Reserved.';
  if (typeof copyright !== 'string') throw Error('footer.copyright 需要字符串');
  const footer = {
    copyright: copyright.replace(/\{(year|author)\}/g, (_, key) =>
      key === 'year' ? String(new Date().getFullYear()) : profile?.name || site.title,
    ),
    customHtml,
    scripts: footerScripts(input.footer?.scripts ?? [], site.url),
    records: input.footer?.records ?? [],
    links: input.footer?.links ?? [
      { name: 'RSS', url: '/rss.xml' },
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
      checkLabel(link.label);
    }
  }
  const start = input.siteInfo?.since;
  if (
    start !== undefined &&
    (!/(Z|[+-]\d{2}:\d{2})$/.test(start) || !Number.isFinite(Date.parse(start)))
  )
    throw Error('siteInfo.since 需要带时区的 ISO 日期时间');
  const links = navigation.map((link) => ({
    ...link,
    icon:
      link.icon ??
      (link.url === '/rss.xml'
        ? 'beacon'
        : link.url.startsWith('mailto:')
          ? 'letter'
          : /^https?:\/\/github\.com\//i.test(link.url)
            ? 'ore'
            : 'portal'),
  }));
  const letter = input.letter;
  if (letter && (!safeURL(letter.url).startsWith('/') || /[?#]/.test(letter.url)))
    throw Error('letter.url 请填写站内文章路径，如 /posts/welcome/');
  const api = music?.api?.trim();
  if (api) safeURL(api);
  const { motion, reading, style, layout } = preferences(input);
  const lang = input.i18n?.defaultLocale ?? 'zh-CN';
  const languages = languagePool(lang, input.i18n?.languages);
  const analytics = tracking(input.analytics);
  const actions = Object.keys(components);
  const overrides = input.components ?? {};
  for (const [id, opts] of Object.entries(overrides)) {
    const item = components[id];
    if (!item) continue;
    if (!opts || typeof opts !== 'object' || Array.isArray(opts)) throw Error('组件配置需要对象：' + id);
    checkLabel(opts.label);
    if (id === 'letter' && opts.label !== undefined) throw Error('信封提示请使用 letter.label');
    if (opts.name !== undefined && (typeof opts.name !== 'string' || !opts.name.trim()))
      throw Error('组件 name 无效：' + id);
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
    actions.map((id) => [id, overrides[id]?.name ?? components[id].label]),
  );
  const defaults = (type: 'toolbar' | 'pin') =>
    enabled
      .filter((id) => components[id][type] !== undefined)
      .sort((a, b) => components[a][type]! - components[b][type]!);
  function select(ids: Tool[]) {
    if (new Set(ids).size !== ids.length) throw Error('工具栏或标牌有重复道具');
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
    site: { logo: true, ...site, lang },
    license,
    profile,
    siteInfo: input.siteInfo,
    footer,
    projects: input.projects,
    navigation: links,
    friends: input.friends ?? [],
    enabled,
    letter: enabled.includes('letter') ? letter : undefined,
    loading: scene?.loading ?? true,
    toolbar: select(scene?.toolbar ?? defaults('toolbar')),
    pins: select(scene?.pins ?? defaults('pin')).map((item) => ({
      ...item,
      label: overrides[item.id]?.name ?? components[item.id].pinLabel ?? item.label,
    })),
    options: {
      animation: motion,
      reader: reading,
      layout,
      languages,
      labels,
      customNames: actions.filter((id) => overrides[id]?.name !== undefined),
      letterHint: letter?.label,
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
