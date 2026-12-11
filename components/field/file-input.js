/* Sloyka · 02 · FileInput — поле файла как зона сброса (HTML + CSS).
   Перетаскивание: класс sl-field--drop на .sl-field. Сброшенные файлы попадают в input и уходят с формой.
   В одиночное поле несколько файлов не принимаются: ошибка в .sl-file-status, прежний выбор остаётся.
   Отключённое поле (и поле в отключённом fieldset) сброс игнорирует. Статус называет выбранные файлы.
   Событие на .sl-field — sl-file-drop, detail.files и detail.accepted. */
(function () {
  if (window.__slFileInput) return;
  window.__slFileInput = true;
  var ONLY_ONE = 'Можно выбрать только один файл';
  function zone(e) {
    var z = e.target instanceof Element ? e.target.closest('.sl-field') : null;
    return z && z.querySelector('input[type="file"]') ? z : null;
  }
  function isFiles(e) {
    return !!e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') >= 0;
  }
  function status(z, text, error) {
    var s = z.querySelector('.sl-file-status');
    if (!s) return;
    s.textContent = text;
    s.classList.toggle('sl-file-status--error', !!error);
    var input = z.querySelector('input[type="file"]');
    if (error) input.setAttribute('aria-invalid', 'true');
    else if (!z.querySelector('.sl-error')) input.removeAttribute('aria-invalid');
  }
  function off(input) { return input.matches(':disabled') || !!input.closest('fieldset[disabled]'); }
  function over(e) {
    var z = zone(e);
    if (!z || !isFiles(e)) return;
    e.preventDefault(); // иначе браузер откроет файл вместо страницы
    var no = off(z.querySelector('input[type="file"]'));
    e.dataTransfer.dropEffect = no ? 'none' : 'copy';
    z.classList.toggle('sl-field--drop', !no);
  }
  document.addEventListener('dragenter', over);
  document.addEventListener('dragover', over);
  document.addEventListener('dragleave', function (e) {
    var z = zone(e);
    if (z && !(e.relatedTarget instanceof Node && z.contains(e.relatedTarget))) z.classList.remove('sl-field--drop');
  });
  document.addEventListener('drop', function (e) {
    var z = zone(e);
    if (!z || !isFiles(e)) return;
    e.preventDefault();
    z.classList.remove('sl-field--drop');
    var input = z.querySelector('input[type="file"]');
    if (off(input)) return;
    var files = Array.prototype.slice.call(e.dataTransfer.files || []);
    if (!files.length) return;
    var accepted = input.multiple || files.length === 1;
    if (accepted) {
      input.files = e.dataTransfer.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    } else status(z, ONLY_ONE, true);
    z.dispatchEvent(new CustomEvent('sl-file-drop', { bubbles: true, detail: { files: files, accepted: accepted } }));
  });
  document.addEventListener('change', function (e) {
    var input = e.target instanceof HTMLInputElement && e.target.type === 'file' ? e.target : null;
    var z = input && input.closest('.sl-field');
    if (!z) return;
    status(z, Array.prototype.map.call(input.files || [], function (f) { return f.name; }).join(', '), false);
  });
})();
