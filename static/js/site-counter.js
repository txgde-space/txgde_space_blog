/* Keep the existing Vercount origin, visitor cookie and article URLs. */
(() => {
  if (window.location.origin !== 'https://blog.txgde.space') return;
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
      target.append('　·　' + data.page_pv + ' 次阅读');
      const total = document.getElementById('busuanzi_value_site_pv');
      if (total && Number.isSafeInteger(data.site_pv)) total.textContent = String(data.site_pv);
    } catch {
      // Keep the article available when the optional counter is blocked.
    }
  });
})();
