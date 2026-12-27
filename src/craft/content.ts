import { safeURL, type Friend } from './config.ts';
import type { Entry } from './catalog.ts';
type Row = Record<string, unknown>;
function object(value: unknown): Row {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('配置项应为对象');
  return value as Row;
}
function text(v: unknown) {
  return v == null ? '' : String(v).trim();
}
const labels = (v: unknown) => [
  ...new Set((Array.isArray(v) ? v.flat() : [v]).map(text).filter(Boolean)),
];
export function normalizeFriends(data: unknown): Friend[] {
  if (data == null) return [];
  if (!Array.isArray(data)) throw Error('友链应为数组或带 list 的分组');
  return data.flatMap((v) => {
    const f = object(v);
    if (Array.isArray(f.list)) return normalizeFriends(f.list);
    const name = text(f.name ?? f.title),
      avatar = text(f.avatar ?? f.logo);
    if (!name) throw Error('友链缺少 name');
    return [
      {
        name,
        url: safeURL(text(f.url)),
        ...(f.label !== undefined ? { label: f.label as Friend['label'] } : {}),
        avatar: avatar ? safeURL(avatar) : undefined,
        description: text(f.description ?? f.desc ?? f.bio),
      },
    ];
  });
}
export function normalizePost(data: unknown, url: string, minutes = 1): Entry {
  const item = object(data);
  const title = text(item.title),
    date = item.day ?? item.date ?? item.published ?? item.pubDate ?? item.pubDatetime;
  const day = (date instanceof Date ? date.toISOString() : text(date)).slice(0, 10);
  if (
    !title ||
    !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
    !Number.isFinite(Date.parse(day)) ||
    new Date(day).toISOString().slice(0, 10) !== day
  )
    throw Error('文章标题或日期无效 ' + url);
  const categories = labels(item.categories ?? item.category);
  return {
    title,
    day,
    url: safeURL(url),
    description: text(item.description ?? item.summary ?? item.excerpt),
    categories: categories.length ? categories : ['未分类'],
    tags: labels(item.tags),
    minutes,
  };
}

// Resolve once when building. Feed order, category membership and dates are irrelevant.
export function letterDocument<T extends { url: string }>(url: string | undefined, documents: T[]) {
  if (!url) return;
  const key = (path: string) => decodeURI(path).replace(/\/$/, '');
  const matches = documents.filter((doc) => key(doc.url) === key(url));
  if (matches.length !== 1) throw Error('letter.url 需要匹配一篇已发布的文章或页面：' + url);
  return matches[0];
}
