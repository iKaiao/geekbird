// Loaded before the stylesheets to avoid a flash of the wrong theme.
(() => {
  'use strict';
  const root = document.documentElement;
  const color = document.querySelector('meta[name="theme-color"]');
  const preferenceKey = 'geekbird.appearance';
  const choices = ['light', 'dark', 'system'];
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const site = window.GEEKBIRD_CONFIG?.defaultTheme;
  const siteDefault = choices.includes(site) ? site : 'system';
  let preference = 'default';
  let toggle;
  let picker;

  function restore() {
    try {
      const saved = localStorage.getItem(preferenceKey);
      preference = choices.includes(saved) ? saved : 'default';
    } catch {
      // A private browser can still switch themes for this page.
    }
    apply();
  }

  function apply() {
    const mode = preference === 'default' ? siteDefault : preference;
    const dark = mode === 'system' ? system.matches : mode === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    if (color) color.content = dark ? '#09152c' : '#ffffff';
    if (picker) picker.value = preference;
    if (toggle) {
      const label = dark ? '切换到浅色模式' : '切换到夜间模式';
      toggle.title = label;
      toggle.setAttribute('aria-label', label);
    }
  }

  function choose(next) {
    preference = choices.includes(next) ? next : 'default';
    try {
      if (preference === 'default') localStorage.removeItem(preferenceKey);
      else localStorage.setItem(preferenceKey, preference);
    } catch {}
    apply();
  }

  restore();
  system.addEventListener?.('change', apply);
  window.addEventListener('storage', event => {
    if (event.key === preferenceKey || event.key === null) restore();
  });
  window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
  document.addEventListener('DOMContentLoaded', () => {
    toggle = document.querySelector('[data-toggle-theme]');
    picker = document.querySelector('[data-appearance]');
    if (toggle) {
      toggle.hidden = false;
      toggle.addEventListener('click', () => choose(root.dataset.theme === 'dark' ? 'light' : 'dark'));
    }
    if (picker) {
      picker.parentElement.hidden = false;
      picker.addEventListener('change', () => choose(picker.value));
    }
    apply();
  });
})();
