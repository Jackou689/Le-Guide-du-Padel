(() => {
  const root = document.documentElement;
  const theme = document.querySelector('[data-theme-switch]');
  const system = matchMedia('(prefers-color-scheme: dark)');
  function apply(value) {
    root.dataset.theme = value;
    theme.setAttribute('aria-pressed', String(value === 'dark'));
  }
  theme.hidden = false;
  apply(root.dataset.theme || (system.matches ? 'dark' : 'light'));
  theme.addEventListener('click', () => {
    const value = root.dataset.theme === 'dark' ? 'light' : 'dark';
    apply(value);
    try { localStorage.setItem('theme', value); } catch {}
  });
  system.addEventListener('change', () => {
    try { if (['light','dark'].includes(localStorage.getItem('theme'))) return; } catch {}
    apply(system.matches ? 'dark' : 'light');
  });
  const menu = document.querySelector('.mobile-menu');
  document.addEventListener('click', e => {
    if (menu.open && (!menu.contains(e.target) || e.target.closest('a'))) menu.open = false;
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
  });
  const filters = document.querySelector('.filters');
  if (filters) {
    filters.hidden = false;
    const cards = Array.from(document.querySelectorAll('.card[data-group]'));
    filters.addEventListener('click', e => {
      const button = e.target.closest('[data-filter]');
      if (!button) return;
      filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      cards.forEach(c => { c.hidden = button.dataset.filter !== 'tous' && c.dataset.group !== button.dataset.filter; });
      const n = cards.filter(c => !c.hidden).length;
      document.querySelector('[data-count]').textContent = n + (n === 1 ? ' guide' : ' guides');
    });
  }
  const bag = document.querySelector('[data-bag]');
  if (bag) {
    const inputs = Array.from(bag.querySelectorAll('input'));
    const update = () => { bag.querySelector('[data-progress]').textContent = inputs.filter(i => i.checked).length + ' sur ' + inputs.length + ' prêts'; };
    bag.addEventListener('change', update);
    bag.querySelector('[data-reset]').addEventListener('click', () => { inputs.forEach(i => { i.checked = false; }); update(); });
    bag.querySelector('[data-print]').addEventListener('click', () => window.print());
    bag.querySelector('.bag-actions').hidden = false;
    update();
  }
  const toc = document.querySelector('.toc');
  if (toc && matchMedia('(max-width: 820px)').matches && !location.hash) toc.open = false;
  if (location.hostname === 'leguidedupadel.fr') {
    const beacon = document.createElement('script');
    beacon.defer = true;
    beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    beacon.setAttribute('data-cf-beacon', '{"token":"e73f652447404adfa9c4ad678725f193"}');
    document.head.append(beacon);
  }
})();