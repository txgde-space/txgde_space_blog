import { licenseParts, t } from './i18n';

export function enhanceProse(root: HTMLElement) {
  // The fetched HTML uses the site's default locale. Only translate the credit labels.
  const credit = root.querySelector<HTMLElement>(':scope > .post-license');
  if (credit) {
    for (const field of credit.querySelectorAll<HTMLElement>('dt[data-credit]'))
      field.textContent = t(field.dataset.credit!);
    const link = credit.querySelector('a[rel~=license]');
    const [before, after] = licenseParts();
    if (link) link.parentElement!.replaceChildren(before, link, after ?? '');
  }
  for (const pre of root.querySelectorAll<HTMLElement>('pre.astro-code')) {
    const block = document.createElement('div');
    block.className = 'code-block';
    pre.before(block);
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.textContent = t('复制');
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(pre.innerText);
        copy.textContent = t('已复制');
      } catch {
        copy.textContent = t('请手动复制');
      }
      window.setTimeout(() => (copy.textContent = t('复制')), 1800);
    };
    block.append(pre, copy);
  }
  for (const image of root.querySelectorAll<HTMLImageElement>('img')) {
    if (image.closest('a')) continue;
    image.onerror = () => {
      if (!/^https?:/.test(image.src)) return;
      const link = document.createElement('a');
      link.href = image.src;
      link.textContent = t('图片加载失败，打开原图 ↗');
      image.replaceWith(link);
    };
  }
}
