/* Sloyka · 35 · Header — меню шапки на телефоне (HTML + CSS).
   Кнопка .sl-header__toggle показывает и прячет разделы: data-open на .sl-header, aria-expanded на кнопке.
   Esc и переход по разделу закрывают меню. Без импортов; слушатели на document. */
(function () {
  if (window.__slHeader) return;
  window.__slHeader = true;
  function set(h, open) {
    if (open) h.setAttribute('data-open', ''); else h.removeAttribute('data-open');
    var b = h.querySelector('.sl-header__toggle');
    if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  document.addEventListener('click', function (e) {
    var t = e.target instanceof Element ? e.target : null;
    if (!t) return;
    var b = t.closest('.sl-header__toggle');
    if (b) { var h = b.closest('.sl-header'); set(h, !h.hasAttribute('data-open')); return; }
    var a = t.closest('.sl-header__nav a');
    if (a) set(a.closest('.sl-header'), false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('dialog[open]')) return;
    var h = document.querySelector('.sl-header[data-open]');
    if (!h) return;
    set(h, false);
    var b = h.querySelector('.sl-header__toggle');
    if (b) b.focus();
  });
})();
