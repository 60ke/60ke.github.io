(async () => {
  const endpoint = 'https://sixtyke-blog-stats.i505125461.workers.dev/stats';
  if (document.visibilityState !== 'visible') {
    await new Promise(resolve => document.addEventListener('visibilitychange', resolve, { once: true }));
  }
  const options = { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' };
  if (location.origin === 'https://60ke.github.io' && !navigator.webdriver && navigator.globalPrivacyControl !== true && navigator.doNotTrack !== '1') {
    const day = new Date(Date.now() + 28800000).toISOString().slice(0, 10);
    try {
      const key = 'blog:daily';
      const old = localStorage.getItem(key) || '';
      const id = old.startsWith(day + '/') ? old.slice(11) : crypto.randomUUID();
      localStorage.setItem(key, day + '/' + id);
      Object.assign(options, { method: 'POST', body: id });
    } catch { /* Storage blocked: display existing totals only. */ }
  }
  try {
    const response = await fetch(endpoint, options);
    if (!response.ok) return;
    const counts = await response.json();
    for (const element of document.querySelectorAll('[data-count]')) {
      const value = counts[element.dataset.count];
      if (Number.isSafeInteger(value)) element.textContent = value.toLocaleString('zh-CN');
    }
  } catch { /* Keep placeholders when offline. Never retry a possibly counted visit. */ }
})();
