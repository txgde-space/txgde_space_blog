import { t } from './i18n';
import type { Theme, Track } from './config';
type Music = Theme['options']['music'];

function field(value: unknown, path: string): unknown {
  for (const key of path.split('.')) {
    if (!value || typeof value !== 'object' || !Object.hasOwn(value, key)) return;
    value = (value as Record<string, unknown>)[key];
  }
  return value;
}
export function parsePlaylist(payload: unknown, base: string, keys: Music['fields'] = {}): Track[] {
  const list = keys.list
    ? field(payload, keys.list)
    : Array.isArray(payload)
      ? payload
      : (field(payload, 'tracks') ??
        field(payload, 'data.tracks') ??
        field(payload, 'data') ??
        field(payload, 'songs'));
  if (!Array.isArray(list)) return [];
  const items: Track[] = [];
  for (const item of list) {
    const title = keys.title ? field(item, keys.title) : (item?.title ?? item?.name);
    const artist = field(item, keys.artist ?? 'artist');
    const src = keys.src ? field(item, keys.src) : (item?.src ?? item?.url);
    if (typeof title !== 'string' || !title.trim() || typeof src !== 'string' || !src.trim()) continue;
    try {
      const url = new URL(src, base);
      if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) continue;
      items.push({
        title: title.trim(),
        artist: typeof artist === 'string' ? artist : '',
        src: url.href,
      });
    } catch {
      continue;
    }
  }
  return items;
}
export function attachPlayer(root: HTMLElement, config: Music, playing: (on: boolean) => void) {
  const audio = root.querySelector('audio')!;
  const tracks = root.querySelector<HTMLElement>('.tracks')!;
  const song = root.querySelector<HTMLElement>('.song')!;
  const artist = root.querySelector<HTMLElement>('.artist')!;
  const status = root.querySelector<HTMLElement>('.audio-status')!;
  const loop = root.querySelector<HTMLButtonElement>('.loop')!;
  const refresh = root.querySelector<HTMLButtonElement>('.reload-music')!;
  let playlist: Track[] = [],
    current = -1,
    repeat = config.loop,
    loading = false;
  audio.volume = config.volume;
  const sync = () => {
    loop.textContent = repeat ? t('循环开启') : t('循环关闭');
    loop.setAttribute('aria-pressed', String(repeat));
    const active = !audio.paused && !audio.ended && !audio.error;
    root.classList.toggle('playing', active);
    playing(active);
    for (const [i, item] of Array.from(tracks.children).entries())
      item.setAttribute('aria-pressed', String(i === current));
  };
  function select(i: number) {
    const track = playlist[i];
    if (!track) return;
    if (audio.src !== track.src) audio.src = track.src;
    current = i;
    song.textContent = track.title;
    artist.textContent = track.artist ?? '';
    audio.hidden = false;
    sync();
  }
  function start(i: number) {
    select(i);
    status.textContent = '';
    audio.play().catch((err) => {
      if (err.name !== 'AbortError') status.textContent = t('无法播放这张唱片，请检查音频地址和格式。');
    });
  }
  async function load(force = false) {
    sync();
    if (!config.api || loading || (!force && playlist.length)) return;
    loading = refresh.disabled = true;
    status.textContent = t('正在取回歌单…');
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    try {
      const url = config.api.startsWith('/') ? new URL(config.api, location.href) : new URL(config.api);
      const res = await fetch(url.href, {
        signal: ctrl.signal,
        headers: { Accept: 'application/json' },
        credentials: 'omit',
        cache: 'no-store',
      });
      if (!res.ok) throw Error();
      const next = parsePlaylist(await res.json(), res.url || url.href, config.fields);
      if (!next.length) {
        status.textContent = t('歌单里没有可播放的曲目，请检查接口字段。');
        return;
      }
      const old = playlist[current]?.src;
      playlist = next;
      tracks.replaceChildren();
      playlist.forEach((track, i) => {
        const btn = root.ownerDocument.createElement('button');
        btn.textContent =
          String(i + 1).padStart(2, '0') +
          '　' +
          track.title +
          (track.artist ? ' · ' + track.artist : '');
        btn.onclick = () => {
          if (i === current && !audio.paused) audio.pause();
          else start(i);
        };
        tracks.append(btn);
      });
      select(
        Math.max(
          0,
          playlist.findIndex((t) => t.src === old),
        ),
      );
      status.textContent = '';
    } catch {
      status.textContent = t('歌单加载失败，请检查网络或接口后刷新。');
    } finally {
      clearTimeout(timer);
      loading = refresh.disabled = false;
    }
  }
  refresh.onclick = () => void load(true);
  loop.onclick = () => {
    repeat = !repeat;
    sync();
  };
  audio.onplay = audio.onpause = sync;
  audio.onended = () => {
    if (current + 1 < playlist.length) start(current + 1);
    else if (repeat && playlist.length) start(0);
    else sync();
  };
  audio.onerror = () => {
    status.textContent = t('这张唱片无法载入，请换一首试试。');
    sync();
  };
  sync();
  return load;
}
