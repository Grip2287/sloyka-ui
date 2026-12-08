/* Sloyka · 00 · ThemeToggle — переключатель темы (HTML + CSS).
   Кнопка [data-sl-theme-toggle] меняет светлую и тёмную тему и запоминает выбор (localStorage 'sl-theme').
   Для страницы без мигания подключите в <head> файл theme-head.js. Из своего кода: slTheme.set('dark' | 'light' | 'system'). */
(function () {
  if (window.slTheme) return;
  var KEY = 'sl-theme';
  var SUN = '<svg class="sl-ic" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="2.8"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M12.6 3.4l-1 1M4.4 11.6l-1 1"/></svg>';
  var MOON = '<svg class="sl-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M13 9.5A5.5 5.5 0 1 1 6.5 3a4.5 4.5 0 0 0 6.5 6.5z"/></svg>';
  var root = document.documentElement;
  function resolved() {
    var t = root.dataset.theme;
    if (t === 'light' || t === 'dark') return t;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function sync() {
    var dark = resolved() === 'dark';
    Array.prototype.forEach.call(document.querySelectorAll('[data-sl-theme-toggle]'), function (b) {
      b.setAttribute('aria-pressed', String(dark));
      b.innerHTML = dark ? SUN : MOON;
    });
  }
  function set(theme) {
    if (theme === 'system') {
      delete root.dataset.theme;
      try { localStorage.removeItem(KEY); } catch (e) { /* тема просто не запомнится */ }
    } else {
      root.dataset.theme = theme;
      try { localStorage.setItem(KEY, theme); } catch (e) { /* тема просто не запомнится */ }
    }
    sync();
  }
  document.addEventListener('click', function (e) {
    // Щелчок уже обработан (кнопка ThemeToggle из React): второй раз не переключаем.
    if (e.defaultPrevented) return;
    var b = e.target instanceof Element ? e.target.closest('[data-sl-theme-toggle]') : null;
    if (b) set(resolved() === 'dark' ? 'light' : 'dark');
  });
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    if (mq.addEventListener) mq.addEventListener('change', sync);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync); else sync();
  window.slTheme = { set: set, get: resolved };
})();
