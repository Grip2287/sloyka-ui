/* Sloyka · 31 · Confirm — окно подтверждения (HTML + CSS). Открывает и закрывает окно modal.js.
   Поле с data-sl-require включает главную кнопку (.sl-confirm__ok), когда введён нужный текст.
   Главная кнопка шлёт событие sl-confirm на <dialog> и закрывает окно. */
(function () {
  if (window.__slConfirm) return;
  window.__slConfirm = true;
  function sync(d) {
    var input = d.querySelector('[data-sl-require]');
    var ok = d.querySelector('.sl-confirm__ok');
    if (input && ok) ok.disabled = input.value.trim() !== input.getAttribute('data-sl-require');
  }
  function close(d) {
    if (window.slModal) window.slModal.close(d);
    else if (typeof d.close === 'function') d.close();
    else d.removeAttribute('open');
  }
  document.addEventListener('input', function (e) {
    var d = e.target instanceof Element ? e.target.closest('dialog.sl-confirm') : null;
    if (d) sync(d);
  });
  // Открытое заново окно — с пустым полем и выключенной кнопкой.
  document.addEventListener('sl-open', function (e) {
    var d = e.target instanceof Element && e.target.matches('dialog.sl-confirm') ? e.target : null;
    if (!d) return;
    var input = d.querySelector('[data-sl-require]');
    if (input) input.value = '';
    sync(d);
  });
  document.addEventListener('click', function (e) {
    var ok = e.target instanceof Element ? e.target.closest('dialog.sl-confirm .sl-confirm__ok') : null;
    if (!ok || ok.disabled) return;
    var d = ok.closest('dialog.sl-confirm');
    d.dispatchEvent(new CustomEvent('sl-confirm', { bubbles: true }));
    close(d);
  });
})();
