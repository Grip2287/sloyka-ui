/* Sloyka · 28 · Breadcrumbs — хлебные крошки (HTML + CSS).
   Кнопка «…» на узком месте раскрывает весь путь: класс is-open на .sl-crumbs. */
(function () {
  if (window.__slBreadcrumbs) return;
  window.__slBreadcrumbs = true;
  document.addEventListener('click', function (e) {
    var b = e.target instanceof Element ? e.target.closest('.sl-crumbs__more button') : null;
    if (b) b.closest('.sl-crumbs').classList.add('is-open');
  });
})();
