import type { Entry } from './catalog';

type Article = { body: HTMLElement; canonical: string };

export function articleCache(books: Entry[], pages?: string[]) {
  const ready = new Map<number, Article>();
  const pending = new Map<number, Promise<Article>>();
  const connection = (
    window.navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  )?.connection;

  function prepare(i: number, source: ParentNode, canonical?: string) {
    const body = source.querySelector<HTMLElement>('.prose');
    if (!body) throw Error('Missing article');
    const url = books[i].url;
    const base = new URL(url, location.href);
    body.querySelectorAll('script,style,iframe,object,embed').forEach((node) => node.remove());
    body.querySelectorAll('a[href]').forEach((node) => {
      const href = node.getAttribute('href')!;
      if (!href.startsWith('#')) node.setAttribute('href', new URL(href, base).href);
    });
    body.querySelectorAll('img').forEach((img) => {
      img.loading = 'lazy';
      img.decoding = 'async';
      const src = img.getAttribute('src');
      if (src && !pages) img.src = new URL(src, base).href;
    });
    body.remove();
    const article = { body, canonical: canonical || url };
    if (ready.size >= 6) ready.delete(ready.keys().next().value!);
    ready.set(i, article);
    return article;
  }

  function direct(i: number, root: HTMLElement) {
    return prepare(
      i,
      root.querySelector('.reading')!,
      document.querySelector('link[rel="canonical"]')?.getAttribute('href') || undefined,
    );
  }

  async function fragment(i: number, speculative: boolean) {
    const response = await fetch(books[i].url + 'reader.json', { priority: speculative ? 'low' : 'auto' });
    if (!response.ok) throw Error('Missing reader file');
    const { html, canonical } = await response.json();
    // Template contents are inert. A preview must not start images or scripts.
    const template = document.createElement('template');
    template.innerHTML = html;
    return prepare(i, template.content, canonical);
  }

  function request(i: number, speculative: boolean) {
    const existing = pending.get(i);
    if (existing) return existing;
    const task = fragment(i, speculative).finally(() => pending.delete(i));
    pending.set(i, task);
    return task;
  }

  async function load(i: number) {
    if (!pages && !import.meta.env.DEV) {
      try {
        return await request(i, false);
      } catch {
        // Only an actual selection may fall back to standalone HTML.
      }
    }
    const template = document.createElement('template');
    if (pages) template.innerHTML = pages[i];
    else {
      const res = await fetch(books[i].url);
      if (!res.ok) throw Error('Missing page');
      template.innerHTML = await res.text();
    }
    const source = template.content;
    return prepare(
      i,
      source.querySelector('.reading')!,
      source.querySelector('link[rel="canonical"]')?.getAttribute('href') || undefined,
    );
  }

  function take(i: number) {
    const hit = ready.get(i);
    if (hit) {
      ready.delete(i);
      ready.set(i, hit);
    }
    return hit;
  }

  function warm(i: number) {
    if (
      pages ||
      import.meta.env.DEV ||
      connection?.saveData ||
      connection?.effectiveType?.endsWith('2g') ||
      !books[i] ||
      ready.has(i) ||
      pending.has(i) ||
      pending.size >= 2
    )
      return;
    void request(i, true).catch(() => {});
  }
  return { take, load, direct, warm };
}
