/* Sloyka · 27 · Tabs — вкладки (HTML + CSS).
   Щелчок и стрелки ← →, Home, End выбирают вкладку и показывают её панель.
   Событие на .sl-tabs-box: change, detail.value (атрибут value вкладки). */
(function () {
  if (window.__slTabs) return;
  window.__slTabs = true;
  function select(box, tab, focus) {
    Array.prototype.forEach.call(box.querySelectorAll('.sl-tabs__tab'), function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
    if (focus) tab.focus();
    box.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { value: tab.value } }));
  }
  document.addEventListener('click', function (e) {
    var t = e.target instanceof Element ? e.target.closest('.sl-tabs__tab') : null;
    if (t) select(t.closest('.sl-tabs-box'), t, false);
  });
  document.addEventListener('keydown', function (e) {
    var t = e.target instanceof Element ? e.target.closest('.sl-tabs__tab') : null;
    if (!t) return;
    var all = Array.prototype.slice.call(t.closest('.sl-tabs').querySelectorAll('.sl-tabs__tab'));
    var i = all.indexOf(t);
    var to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: all.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    select(t.closest('.sl-tabs-box'), all[(to + all.length) % all.length], true);
  });
})();
