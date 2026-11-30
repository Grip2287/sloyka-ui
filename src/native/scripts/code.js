/* Sloyka · 32 · CodeBlock, Secret, Command — код, секрет, команда (HTML + CSS).
   Кнопка data-sl-copy копирует код (.sl-code), команду (.sl-cmd) или секрет (data-value у .sl-secret__value)
   и на 1,5 с показывает «Скопировано». Кнопка data-sl-reveal показывает и прячет секрет. */
(function () {
  if (window.__slCode) return;
  window.__slCode = true;
  var COPY = '__SL_ICON_copy__';
  var CHECK = '__SL_ICON_check__';
  var EYE = '__SL_ICON_eye__';
  var EYE_OFF = '__SL_ICON_eye-off__';
  var MASK = new Array(25).join('•');
  function textFor(btn) {
    var secret = btn.closest('.sl-secret');
    if (secret) return secret.querySelector('.sl-secret__value').getAttribute('data-value') || '';
    var cmd = btn.closest('.sl-cmd');
    if (cmd) return cmd.querySelector('code').textContent;
    var code = btn.closest('.sl-code');
    if (!code) return '';
    return Array.prototype.map.call(code.querySelectorAll('.sl-code__line'), function (l) { return l.textContent.replace(/\n$/, ''); }).join('\n');
  }
  function swapIcon(btn, html) {
    var old = btn.querySelector('svg');
    if (!old) return;
    var box = document.createElement('span');
    box.innerHTML = html;
    old.replaceWith(box.firstElementChild);
  }
  function done(btn, on) {
    var label = btn.querySelector('span');
    btn.classList.toggle('is-done', on);
    swapIcon(btn, on ? CHECK : COPY);
    if (label) label.textContent = on ? 'Скопировано' : 'Копировать';
    else btn.setAttribute('aria-label', on ? 'Скопировано' : 'Копировать');
  }
  document.addEventListener('click', function (e) {
    var t = e.target instanceof Element ? e.target : null;
    if (!t) return;
    var copy = t.closest('[data-sl-copy]');
    if (copy) {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(textFor(copy)).then(function () {
        done(copy, true);
        clearTimeout(copy.__slTimer);
        copy.__slTimer = setTimeout(function () { done(copy, false); }, 1500);
      }, function () {});
      return;
    }
    var reveal = t.closest('[data-sl-reveal]');
    if (reveal) {
      var value = reveal.closest('.sl-secret').querySelector('.sl-secret__value');
      var shown = reveal.getAttribute('aria-label') === 'Скрыть';
      value.textContent = shown ? MASK : value.getAttribute('data-value');
      reveal.setAttribute('aria-label', shown ? 'Показать' : 'Скрыть');
      swapIcon(reveal, shown ? EYE : EYE_OFF);
    }
  });
})();
