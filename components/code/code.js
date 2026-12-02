/* Sloyka · 32 · CodeBlock, Secret, Command — код, секрет, команда (HTML + CSS).
   Кнопка data-sl-copy копирует код (.sl-code), команду (.sl-cmd) или секрет (data-value у .sl-secret__value)
   и на 1,5 с показывает «Скопировано». Кнопка data-sl-reveal показывает и прячет секрет. */
(function () {
  if (window.__slCode) return;
  window.__slCode = true;
  var COPY = '<svg class="sl-ic" viewBox="0 0 16 16" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2"/></svg>';
  var CHECK = '<svg class="sl-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7"/></svg>';
  var EYE = '<svg class="sl-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/></svg>';
  var EYE_OFF = '<svg class="sl-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.3 3.8A6.6 6.6 0 0 1 8 3.5c4 0 6.5 4.5 6.5 4.5a11 11 0 0 1-1.6 2.1M4.2 4.9A11 11 0 0 0 1.5 8S4 12.5 8 12.5a6.4 6.4 0 0 0 3-.7"/><path d="M6.6 6.6a2 2 0 0 0 2.8 2.8M2.5 2.5l11 11"/></svg>';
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
