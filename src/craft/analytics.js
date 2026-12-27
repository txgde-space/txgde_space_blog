/* Keep the existing Vercount origin, visitor cookie and article URLs. */
(() => {
  const { origin, scripts, counter, views } = document.currentScript.dataset;
  if (window.location.origin !== origin) return;
  for (const { src, attributes } of JSON.parse(scripts)) {
    const tracker = document.createElement('script');
    tracker.src = src;
    tracker.async = true;
    for (const [name, value] of Object.entries(attributes ?? {})) tracker.setAttribute(name, value);
    document.body.appendChild(tracker);
  }
  if (counter !== 'vercount') return;
  const script = document.createElement('script');
  script.src = 'https://cn.vercount.one/js';
  script.async = true;
  script.dataset.siteCounter = '';
  document.querySelectorAll('script[data-site-counter]').forEach(node => node.remove());
  document.body.appendChild(script);

  // Reading inside the room is a virtual page view. The main loader owns UV.
  document.addEventListener('craft:read', async ({ detail, target }) => {
    try {
      const url = new URL(detail.url, window.location.origin);
      if (url.origin !== window.location.origin || !target.isConnected) return;
      const response = await fetch('https://events.vercount.one/api/v2/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.href, isNewUv: false }),
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) return;
      const { status, data } = await response.json();
      if (status !== 'success' || !Number.isSafeInteger(data?.page_pv) || !target.isConnected) return;
      target.append('　·　' + data.page_pv + ' ' + (detail.views || views));
      const total = document.getElementById('busuanzi_value_site_pv');
      if (total && Number.isSafeInteger(data.site_pv)) total.textContent = String(data.site_pv);
    } catch {
      // Keep the article available when the optional counter is blocked.
    }
  });
})();
