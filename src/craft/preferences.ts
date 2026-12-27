type Palette = { paper?: string; ink?: string; accent?: string; tint?: string };
export type Layout = Partial<Record<'shelf' | 'table' | 'book' | 'letter' | 'rightWall' | 'map', [number, number]>>;
export type Preferences = {
  appearance?: { fontFamily?: string; day?: Palette; night?: Palette };
  reader?: {
    maxWidth?: number;
    maxHeight?: number;
    fontSize?: number;
    outlineOpen?: boolean;
    showProgress?: boolean;
    drawerWidth?: number;
  };
  animation?: { enabled?: boolean; turnSpeed?: number; cameraSpeed?: number };
  layout?: Layout;
  i18n?: { defaultLocale?: string; languages?: string[] };
  analytics?: {
    vercount?: boolean;
    scripts?: { src: string; attributes?: Record<string, string> }[];
  };
};

function flag(field: string, value: boolean | undefined, fallback = true) {
  if (value === undefined) return fallback;
  if (typeof value !== 'boolean') throw Error(field + ' 需要布尔值');
  return value;
}
function range(field: string, value: number | undefined, fallback: number, min: number, max: number) {
  if (value === undefined) return fallback;
  if (!Number.isFinite(value) || value < min || value > max)
    throw Error(field + ' 超出范围 ' + min + '–' + max);
  return value;
}

export function preferences(input: Preferences) {
  const { animation, reader, appearance, layout = {} } = input;
  const motion = {
    enabled: flag('animation.enabled', animation?.enabled),
    turnSpeed: range('animation.turnSpeed', animation?.turnSpeed, 1, 0.25, 4),
    cameraSpeed: range('animation.cameraSpeed', animation?.cameraSpeed, 1, 0.25, 4),
  };
  const reading = {
    showProgress: flag('reader.showProgress', reader?.showProgress),
    outlineOpen: flag('reader.outlineOpen', reader?.outlineOpen),
    drawerWidth: range('reader.drawerWidth', reader?.drawerWidth, 820, 600, 1400),
  };
  const style: Record<string, string | number> = {};
  if (reader?.maxWidth !== undefined)
    style['--reader-width'] = range('reader.maxWidth', reader.maxWidth, 1500, 680, 3000) + 'px';
  if (reader?.maxHeight !== undefined)
    style['--reader-height'] = range('reader.maxHeight', reader.maxHeight, 1240, 320, 2400) + 'px';
  if (reader?.fontSize !== undefined)
    style['--reader-size'] = range('reader.fontSize', reader.fontSize, 17, 12, 28) + 'px';
  const font = appearance?.fontFamily;
  if (font !== undefined) {
    if (typeof font !== 'string' || !font.trim() || !/^[\p{L}\p{N} "'_,.-]+$/u.test(font))
      throw Error('appearance.fontFamily 需要字体名称列表');
    style['--room-font'] = font;
  }
  for (const mode of ['day', 'night'] as const) {
    const tint = appearance?.[mode]?.tint;
    if (tint !== undefined) {
      if (typeof tint !== 'string' || !/^#[\da-f]{8}$/i.test(tint))
        throw Error('appearance.' + mode + '.tint 需要 #RRGGBBAA');
      style['--' + mode + '-tint'] = tint;
    }
    for (const key of ['paper', 'ink', 'accent'] as const) {
      const value = appearance?.[mode]?.[key];
      if (value === undefined) continue;
      if (typeof value !== 'string' || !/^#[\da-f]{6}$/i.test(value))
        throw Error('appearance.' + mode + '.' + key + ' 需要 #RRGGBB');
      style['--' + mode + '-' + key] = value;
    }
  }
  for (const [id, pair] of Object.entries(layout)) {
    if (!['shelf', 'table', 'book', 'letter', 'rightWall', 'map'].includes(id) || !Array.isArray(pair) ||
        pair.length !== 2 || !pair.every(Number.isFinite))
      throw Error('layout.' + id + ' 需要有效的 [x, y] 偏移');
  }
  return { motion, reading, style, layout };
}

export function tracking(input: Preferences['analytics']) {
  const scripts = input?.scripts ?? [];
  if (!Array.isArray(scripts)) throw Error('analytics.scripts 需要数组');
  for (const item of scripts) {
    const { src, attributes = {} } = item;
    if (typeof src !== 'string' || !/^(https:\/\/|\/(?!\/))/.test(src) || /[\s\\]/.test(src))
      throw Error('analytics.scripts.src 需要 HTTPS 地址或站内路径');
    new URL(src, 'https://example.org');
    if (typeof attributes !== 'object' || !attributes || Array.isArray(attributes) ||
        Object.entries(attributes).some(([k, v]) => !/^data-[a-z0-9_-]+$/.test(k) || typeof v !== 'string'))
      throw Error('analytics.scripts.attributes 只支持 data-* 字符串');
  }
  return { vercount: flag('analytics.vercount', input?.vercount, false), scripts };
}
