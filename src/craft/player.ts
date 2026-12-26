import type { Theme, Track } from './config';
export function attachPlayer(
  root: HTMLElement,
  config: Theme['options']['music'],
  playing: (on: boolean) => void,
) {
  const audio = root.querySelector('audio')!;
  const tracks = root.querySelector<HTMLElement>('.tracks')!;
  const files = root.querySelector<HTMLInputElement>('.local-music')!;
  const song = root.querySelector<HTMLElement>('.song')!;
  const artist = root.querySelector<HTMLElement>('.artist')!;
  const status = root.querySelector<HTMLElement>('.audio-status')!;
  const loop = root.querySelector<HTMLButtonElement>('.loop')!;
  const playlist: Track[] = [...config.tracks];
  let current = -1,
    repeat = config.loop;
  audio.volume = config.volume;
  const sync = () => {
    loop.textContent = repeat ? '循环开启' : '循环关闭';
    loop.setAttribute('aria-pressed', String(repeat));
    root.classList.toggle('playing', !audio.paused);
    playing(!audio.paused);
    for (const [i, item] of Array.from(tracks.children).entries())
      item.setAttribute('aria-pressed', String(i === current));
  };
  const start = (i: number) => {
    if (i !== current) {
      const track = playlist[i];
      audio.src = track.src;
      current = i;
      song.textContent = track.title;
      artist.textContent = track.artist ?? '';
    }
    status.textContent = '';
    sync();
    audio.play().catch((err) => {
      if (err.name !== 'AbortError') status.textContent = '无法播放这张唱片，请检查音频地址和格式。';
    });
  };
  function append(track: Track, i: number) {
    const btn = document.createElement('button');
    btn.textContent = String(i + 1).padStart(2, '0') + '　' + track.title;
    btn.onclick = () => {
      if (current === i && !audio.paused) audio.pause();
      else start(i);
    };
    tracks.append(btn);
  }
  playlist.forEach(append);
  if (playlist.length) {
    song.textContent = playlist[0].title;
    artist.textContent = playlist[0].artist ?? '';
    audio.src = playlist[0].src;
    current = 0;
  } else audio.hidden = true;
  root.querySelector<HTMLButtonElement>('.pick-music')!.onclick = () => files.click();
  files.onchange = () => {
    if (!config.allowLocal || !files.files?.length) return;
    const first = playlist.length;
    for (const file of Array.from(files.files)) {
      const track = {
        title: file.name.replace(/\.[^.]+$/, ''),
        src: URL.createObjectURL(file),
        artist: '本地音乐',
      };
      append(track, playlist.length);
      playlist.push(track);
    }
    files.value = '';
    audio.hidden = false;
    start(first);
  };
  loop.onclick = () => {
    repeat = !repeat;
    sync();
  };
  audio.onplay = audio.onpause = sync;
  audio.onended = () => {
    if (current + 1 < playlist.length) start(current + 1);
    else if (repeat) start(0);
    else sync();
  };
  audio.onerror = () => {
    status.textContent = '这张唱片无法载入。';
    playing(false);
  };
  sync();
}
