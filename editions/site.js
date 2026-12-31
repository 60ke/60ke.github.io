(() => {
  'use strict';
  const root = document.documentElement;
  const choices = [...document.querySelectorAll('[data-edition-choice]')];
  const note = document.getElementById('edition-note');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const store = {
    get(key) { try { return localStorage.getItem(key) } catch { return null } },
    put(key, value) {
      try {
        if (value) localStorage.setItem(key, value);
        else localStorage.removeItem(key);
        return true;
      } catch { return false }
    }
  };
  function change(id, remember = false) {
    const edition = id === 'D' ? 'D' : 'A';
    root.dataset.edition = edition;
    for (const choice of choices) choice.setAttribute('aria-pressed', String(choice.dataset.editionChoice === edition));
    document.querySelector('meta[name="theme-color"]').content = edition === 'A' ? '#f8efdf' : '#fffdf7';
    if (remember) {
      const ok = store.put('60ke:edition', edition);
      note.textContent = (edition === 'A' ? '个人刊物' : '窗边手记') + (ok ? '' : '，当前浏览器未允许保存偏好');
    }
    document.dispatchEvent(new CustomEvent('editionchange', {detail:edition}));
  }
  choices.forEach(button => button.addEventListener('click', () => {
    const theme = button.dataset.editionChoice;
    if (root.dataset.edition === theme) return;
    if (reduced.matches || !document.startViewTransition) change(theme, true);
    else document.startViewTransition(() => change(theme, true));
  }));
  change(root.dataset.edition);
  function showSave(button, saved) {
    button.setAttribute('aria-pressed', String(saved));
    button.textContent = saved ? '已收藏' : '收藏';
  }
  const saves = [...document.querySelectorAll('[data-save]')];
  const archive = document.querySelector('[data-saved]');
  const onlySaved = new URL(location.href).searchParams.get('saved') === '1';
  function syncArchive() {
    if (!archive) return;
    (onlySaved ? archive : document.querySelector('[data-all]')).setAttribute('aria-current', 'page');
    if (!onlySaved) return;
    let count = 0;
    for (const year of document.querySelectorAll('.year')) {
      let visible = false;
      for (const link of year.querySelectorAll('a')) {
        link.hidden = store.get('60ke:saved:' + link.getAttribute('href')) !== '1';
        if (!link.hidden) { visible = true; count++; }
      }
      year.hidden = !visible;
      document.querySelector('.subnav a[href="#' + year.id + '"]').hidden = !visible;
    }
    document.getElementById('empty-saved').hidden = count > 0;
  }
  function syncSaves() {
    syncArchive();
    saves.forEach(button => showSave(button, store.get('60ke:saved:' + button.dataset.save) === '1'));
  }
  syncSaves();
  saves.forEach(button => button.addEventListener('click', () => {
    const on = button.getAttribute('aria-pressed') !== 'true';
    const ok = store.put('60ke:saved:' + button.dataset.save, on ? '1' : null);
    showSave(button, on);
    note.textContent = ok ? (on ? '已收藏到本机' : '已取消收藏') : '未允许本地存储，仅本页有效';
  }));
  window.addEventListener('storage', e => {
    if (!e.key || e.key === '60ke:edition') change(e.newValue);
    syncSaves();
  });
  window.addEventListener('pageshow', e => {
    document.body.classList.remove('turning');
    if (e.persisted) { change(store.get('60ke:edition') || root.dataset.edition); syncSaves(); }
  });

  // Keep normal links, modifier clicks, browser navigation and reduced motion intact.
  const corner = document.querySelector('.corner');
  if (corner) {
    let start, moved = false;
    corner.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      start = e.clientX;
      moved = false;
      corner.setPointerCapture(e.pointerId);
    });
    corner.addEventListener('pointermove', e => {
      if (start == null) return;
      moved = start - e.clientX > 35;
      corner.style.setProperty('--peel', Math.min(innerWidth * .6, Math.max(32, start - e.clientX + 36)) + 'px');
    });
    function clear() { start = null; corner.style.removeProperty('--peel') }
    corner.addEventListener('pointerup', e => {
      clear();
      if (moved && !e.ctrlKey && !e.metaKey) corner.click();
    });
    corner.addEventListener('pointercancel', clear);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-open]');
    if (!a || e.defaultPrevented || e.button || e.altKey || e.shiftKey || e.metaKey || e.ctrlKey || a.target || reduced.matches) return;
    if (a.origin !== location.origin) return;
    e.preventDefault();
    if (document.body.classList.contains('turning')) return;
    document.body.classList.add('turning');
    setTimeout(() => { location.assign(a.href); }, 320);
    setTimeout(() => document.body.classList.remove('turning'), 1100);
  });
  const dialog = document.querySelector('#editor-preview');
  if (dialog?.showModal) {
    document.getElementById('editor-open').addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      dialog.querySelector('img').loading = 'eager';
      dialog.showModal();
    });
    dialog.addEventListener('click', e => {
      if (e.target === dialog && !dialog.matches(':hover')) dialog.close();
    });
  }
  const toc = document.querySelector('.rail details');
  if (toc && matchMedia('(max-width:830px)').matches) toc.open = false;
  const progress = document.querySelector('.read-progress');
  if (progress) {
    const tick = () => {
      const distance = Math.max(1, root.scrollHeight - innerHeight);
      progress.style.transform = 'scaleX(' + Math.min(1, Math.max(0, scrollY / distance)) + ')';
    };
    tick();
    addEventListener('scroll', tick, {passive:true});
    addEventListener('resize', tick);
    addEventListener('load', tick);
    document.addEventListener('editionchange', tick);
  }
  document.querySelectorAll('.highlight').forEach(block => {
    const code = [...block.querySelectorAll('pre code')].pop();
    if (!code || !navigator.clipboard) return;
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'copy-code';
    copy.textContent = '复制';
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        copy.textContent = '已复制';
      } catch { copy.textContent = '请手动复制' }
      setTimeout(() => copy.textContent = '复制', 1900);
    });
    block.prepend(copy);
  });

  // Existing /search/index.json is generated from the original Markdown.
  const form = document.querySelector('.lookup');
  if (!form) return;
  const input = form.elements.namedItem('keyword');
  const results = document.getElementById('matches');
  const status = document.getElementById('notice');
  let entries, request = 0;
  async function search() {
    const query = input.value.trim().toLocaleLowerCase();
    const id = ++request;
    results.replaceChildren();
    status.textContent = '';
    if (!query) return;
    status.textContent = '搜索中…';
    try {
      if (!entries) entries = fetch(form.dataset.index).then(response => {
        if (!response.ok) throw Error('index');
        return response.json();
      });
      const rows = await entries;
      if (id !== request) return;
      for (const row of rows) {
        const pos = row.content.toLocaleLowerCase().indexOf(query);
        if (pos < 0 && !row.title.toLocaleLowerCase().includes(query)) continue;
        const link = document.createElement('a');
        const title = document.createElement('strong');
        const description = document.createElement('p');
        link.href = new URL(row.permalink, location.href).pathname;
        link.dataset.open = '';
        title.textContent = row.title;
        const start = Math.max(0, pos - 35);
        description.textContent = (start ? '…' : '') + row.content.slice(start, start + 128).replace(/\s+/g,' ') + '…';
        link.append(title, description);
        results.append(link);
      }
      status.textContent = results.childElementCount ? '找到 ' + results.childElementCount + ' 篇文章' : '没找到相关文章，换个词试试。';
    } catch {
      entries = null;
      if (id === request) status.textContent = '暂时无法读取文章索引，请稍后重试。';
    }
  }
  function restoreQuery() { input.value = new URL(location.href).searchParams.get('keyword') || ''; search(); }
  form.addEventListener('submit', e => {
    e.preventDefault();
    const url = new URL(location.href);
    url.searchParams.set('keyword', input.value.trim());
    history.pushState(null, '', url);
    search();
  });
  addEventListener('popstate', restoreQuery);
  restoreQuery();
})();
