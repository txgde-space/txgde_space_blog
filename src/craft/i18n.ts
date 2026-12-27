import { discover } from './discovery';

export type Locale = {
  tag: string;
  name: string;
  short: string;
  messages: Record<string, string>;
  singular?: Record<string, string>;
};
const valid = (value: unknown) => typeof value === 'string' && !!value.trim();
const dictionary = (value: Record<string, string>) =>
  value && !Array.isArray(value) && typeof value === 'object' && Object.values(value).every(valid);
const packs = discover<Locale>(
  import.meta.glob<Locale>('./locales/*/index.ts', { eager: true, import: 'default' }),
  '语言包',
  (pack) => valid(pack.tag) && valid(pack.name) && valid(pack.short) &&
    dictionary(pack.messages) && (!pack.singular || dictionary(pack.singular)),
);
for (const [id, pack] of Object.entries(packs)) {
  if (id !== pack.tag.toLowerCase() || !Intl.getCanonicalLocales(pack.tag).length)
    throw Error('语言目录名须为小写语言标签 ' + pack.tag);
}
export const locales = Object.values(packs);
function find(lang: string) {
  const id = lang.toLowerCase();
  return packs[id] ?? packs[id.split('-')[0]];
}
export function languagePool(lang: string, selected?: string[]) {
  if (selected && (!Array.isArray(selected) || !selected.length))
    throw Error('i18n.languages 需要非空语言列表');
  const languages = (selected ?? locales.map((pack) => pack.tag)).map((tag) => {
    const pack = typeof tag === 'string' && packs[tag.toLowerCase()];
    if (!pack) throw Error('i18n.languages 未安装语言包 ' + tag);
    return pack.tag;
  });
  if (new Set(languages).size !== languages.length) throw Error('i18n.languages 包含重复语言');
  const first = find(lang)?.tag;
  if (!first || !languages.includes(first)) throw Error('i18n.defaultLocale 需要对应的已启用语言包 ' + lang);
  return languages;
}
export function translate(source: string, lang: string, count?: number) {
  const pack = find(lang);
  if (!pack) return source;
  const one = pack.singular;
  if (count === 1 && one && Object.hasOwn(one, source)) return one[source];
  return Object.hasOwn(pack.messages, source) ? pack.messages[source] : source;
}
let current = 'zh-CN';
export const t = (source: string) => translate(source, current);
export function licenseParts(lang = current) {
  return translate('本文章采用 {license} 进行许可。', lang).split('{license}');
}
export const countLabel = (source: string, count: number) =>
  translate(source, current, count).replaceAll('{n}', String(count));
export const postCount = (count: number) => countLabel('{n} 篇', count);
export const daysUp = (days: number) => countLabel('已运行 {n} 天', days);
export function nextLanguage(languages: string[]) {
  const index = languages.indexOf(find(current)!.tag);
  return find(languages[(index + 1) % languages.length])!;
}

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
            .join(t('，'));
        else if (el.closest('.shelf-signs'))
          parts[0] = t('聚焦{label}').replace('{label}', () => t(label.slice(2)));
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
