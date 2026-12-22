(() => {
  const root = document.documentElement;
  const theme = document.querySelector('.theme');
  const device = window.matchMedia('(prefers-color-scheme: dark)');
  const key = 'kanak-theme';

  function refreshTheme() {
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : device.matches;
    theme.setAttribute('aria-pressed', String(dark));
    theme.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  }

  function readTheme() {
    try {
      const value = localStorage.getItem(key);
      if (value === 'light' || value === 'dark') root.dataset.theme = value;
      else delete root.dataset.theme;
    } catch { /* Browsing with storage disabled still supports manual toggling. */ }
    refreshTheme();
  }

  theme.addEventListener('click', () => {
    root.dataset.theme = theme.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
    try { localStorage.setItem(key, root.dataset.theme); } catch {}
    refreshTheme();
  });
  device.addEventListener('change', refreshTheme);
  window.addEventListener('storage', readTheme);
  window.addEventListener('pageshow', readTheme);
  refreshTheme();
  theme.hidden = false;

  const menu = document.querySelector('.menu');
  const navigation = document.querySelector('.navigation');
  const close = () => menu.setAttribute('aria-expanded', 'false');
  menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      close();
      menu.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!navigation.contains(event.target) || event.target.closest('a')) close();
  });
  window.addEventListener('pageshow', close);
  menu.hidden = false;
})();
