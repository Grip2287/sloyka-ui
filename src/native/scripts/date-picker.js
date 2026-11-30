/* Sloyka · 30 · DatePicker — выбор даты и периода (HTML + CSS). Повторяет React-компонент.
   Поле .sl-date__field открывает календарь; Esc и щелчок снаружи закрывают. Стрелки двигают день, «‹ ›» листают месяцы.
   Одна дата — щелчок; период (.sl-date--range) — два щелчка или готовый период, затем «Применить».
   Сегодня — атрибут data-today="ГГГГ-ММ-ДД" у .sl-date (без него — текущая дата).
   Событие change на .sl-date: detail.value — 'ГГГГ-ММ-ДД' или { from, to }. Скрытые поля формы обновляются. */
(function () {
  if (window.__slDatePicker) return;
  window.__slDatePicker = true;
  var MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  var GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var WD = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(y, m, d) { var t = new Date(Date.UTC(y, m, d)); return t.getUTCFullYear() + '-' + pad(t.getUTCMonth() + 1) + '-' + pad(t.getUTCDate()); }
  function parse(s) { var p = s.split('-'); return { y: +p[0], m: +p[1] - 1, d: +p[2] }; }
  function add(s, n) { var p = parse(s); return iso(p.y, p.m, p.d + n); }
  function fmt(s) { var p = parse(s); return p.d + ' ' + GEN[p.m] + ' ' + p.y; }
  function fmtRange(a, b) {
    if (a === b) return fmt(a);
    var x = parse(a), y = parse(b);
    if (x.y !== y.y) return fmt(a) + ' – ' + fmt(b);
    if (x.m !== y.m) return x.d + ' ' + GEN[x.m] + ' – ' + y.d + ' ' + GEN[y.m] + ' ' + y.y;
    return x.d + ' – ' + y.d + ' ' + GEN[y.m] + ' ' + y.y;
  }
  function preset(key, today) {
    var p = parse(today);
    switch (key) {
      case 'today': return { from: today, to: today };
      case 'yesterday': return { from: add(today, -1), to: add(today, -1) };
      case 'week': return { from: add(today, -6), to: today };
      case 'month30': return { from: add(today, -29), to: today };
      case 'this-month': return { from: iso(p.y, p.m, 1), to: today };
      case 'prev-month': return { from: iso(p.y, p.m - 1, 1), to: iso(p.y, p.m, 0) };
    }
    return null;
  }
  function now() { var t = new Date(); return iso(t.getFullYear(), t.getMonth(), t.getDate()); }

  /** Состояние берём из разметки при первом обращении: выбранные дни, режим, сегодня. */
  function state(el) {
    if (el.__sl) return el.__sl;
    var range = el.classList.contains('sl-date--range');
    var start = el.querySelector('.sl-date__d--start');
    var end = el.querySelector('.sl-date__d--end');
    var value = start ? { from: start.getAttribute('data-date'), to: (end || start).getAttribute('data-date') } : null;
    var today = el.getAttribute('data-today') || now();
    el.__sl = { range: range, today: today, value: value, draft: value, picking: false, preset: null, view: null, focus: null };
    return el.__sl;
  }

  function render(el) {
    var s = state(el);
    var v = s.view;
    el.querySelector('.sl-date__month').textContent = MONTHS[v.m] + ' ' + v.y;
    var first = (new Date(Date.UTC(v.y, v.m, 1)).getUTCDay() + 6) % 7;
    var days = [];
    for (var i = 0; i < 42; i++) days.push(iso(v.y, v.m, i - first + 1));
    var inView = days.filter(function (d) { return parse(d).m === v.m; });
    var d = s.draft;
    var target = [s.focus, d && d.to, d && d.from, s.today].filter(function (x) { return x && inView.indexOf(x) >= 0; })[0] || inView[0];
    var html = WD.map(function (w) { return '<span class="sl-date__wd" aria-hidden="true">' + w + '</span>'; }).join('');
    days.forEach(function (day) {
      var p = parse(day);
      if (p.m !== v.m) { html += '<span class="sl-date__d sl-date__d--out" aria-hidden="true"><span>' + p.d + '</span></span>'; return; }
      var sel = d && day >= d.from && day <= d.to;
      var cls = ['sl-date__d'];
      if (day === s.today) cls.push('sl-date__d--today');
      if (sel && d.from !== d.to) cls.push('sl-date__d--in');
      if (d && day === d.from) cls.push('sl-date__d--start');
      if (d && day === d.to) cls.push('sl-date__d--end');
      html += '<button type="button" data-date="' + day + '" aria-label="' + fmt(day) + '" aria-pressed="' + Boolean(sel) + '"' +
        (day === s.today ? ' aria-current="date"' : '') + ' tabindex="' + (day === target ? 0 : -1) + '" class="' + cls.join(' ') + '"><span>' + p.d + '</span></button>';
    });
    el.querySelector('.sl-date__grid').innerHTML = html;
    Array.prototype.forEach.call(el.querySelectorAll('.sl-date__presets button'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-preset') === s.preset));
    });
    var hint = el.querySelector('.sl-date__hint');
    if (hint) hint.textContent = s.picking ? 'Выберите конец периода' : 'Выберите начало и конец';
    var apply = el.querySelector('.sl-date__apply');
    if (apply) apply.disabled = !d;
    if (s.focus) { var f = el.querySelector('[data-date="' + s.focus + '"]'); if (f) f.focus(); }
  }

  function open(el, on) {
    var s = state(el);
    var pop = el.querySelector('.sl-date__pop');
    var field = el.querySelector('.sl-date__field');
    if (on) {
      var p = parse(s.value ? s.value.to : s.today);
      s.view = { y: p.y, m: p.m };
      s.draft = s.value;
      s.picking = false;
      s.preset = null;
      s.focus = null;
      render(el);
    }
    pop.hidden = !on;
    field.setAttribute('aria-expanded', String(on));
  }
  function close(el, focus) { open(el, false); if (focus) el.querySelector('.sl-date__field').focus(); }

  function commit(el, d) {
    var s = state(el);
    s.value = d;
    var text = el.querySelector('.sl-date__value');
    text.textContent = s.range ? fmtRange(d.from, d.to) : fmt(d.from);
    text.classList.remove('sl-date__value--empty');
    var inputs = el.querySelectorAll('input[type="hidden"]');
    if (s.range && inputs.length === 2) { inputs[0].value = d.from; inputs[1].value = d.to; }
    else if (inputs.length === 1) inputs[0].value = d.from;
    el.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { value: s.range ? { from: d.from, to: d.to } : d.from } }));
  }

  document.addEventListener('click', function (e) {
    var t = e.target instanceof Element ? e.target : null;
    var el = t && t.closest('.sl-date');
    if (!el) return;
    var s = state(el);
    if (t.closest('.sl-date__field')) { open(el, el.querySelector('.sl-date__pop').hidden); return; }
    var nav = t.closest('.sl-date__nav .sl-btn');
    if (nav) {
      var k = nav.getAttribute('aria-label') === 'Следующий месяц' ? 1 : -1;
      var x = new Date(Date.UTC(s.view.y, s.view.m + k, 1));
      s.view = { y: x.getUTCFullYear(), m: x.getUTCMonth() };
      s.focus = null;
      render(el);
      return;
    }
    var day = t.closest('[data-date]');
    if (day) {
      var d = day.getAttribute('data-date');
      s.preset = null;
      s.focus = null;
      if (!s.range) { s.draft = { from: d, to: d }; commit(el, s.draft); close(el, true); return; }
      if (!s.picking || !s.draft) { s.draft = { from: d, to: d }; s.picking = true; }
      else { s.draft = d < s.draft.from ? { from: d, to: s.draft.from } : { from: s.draft.from, to: d }; s.picking = false; }
      render(el);
      return;
    }
    var pr = t.closest('[data-preset]');
    if (pr) {
      s.draft = preset(pr.getAttribute('data-preset'), s.today);
      s.picking = false;
      s.preset = pr.getAttribute('data-preset');
      var p = parse(s.draft.to);
      s.view = { y: p.y, m: p.m };
      s.focus = null;
      render(el);
      return;
    }
    if (t.closest('.sl-date__reset')) { s.draft = null; s.picking = false; s.preset = null; render(el); return; }
    if (t.closest('.sl-date__apply') && s.draft) { commit(el, s.draft); close(el, true); }
  });

  document.addEventListener('keydown', function (e) {
    var t = e.target instanceof Element ? e.target : null;
    var el = t && t.closest('.sl-date');
    if (!el) return;
    if (e.key === 'Escape' && !el.querySelector('.sl-date__pop').hidden) { e.preventDefault(); close(el, true); return; }
    var day = t.closest('[data-date]');
    var step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!day || !step) return;
    e.preventDefault();
    var s = state(el);
    var next = add(day.getAttribute('data-date'), step);
    var p = parse(next);
    s.view = { y: p.y, m: p.m };
    s.focus = next;
    render(el);
  });

  // Щелчок вне открытого календаря закрывает его без изменений.
  document.addEventListener('pointerdown', function (e) {
    var t = e.target instanceof Node ? e.target : null;
    Array.prototype.forEach.call(document.querySelectorAll('.sl-date'), function (el) {
      if (!el.querySelector('.sl-date__pop').hidden && !(t && el.contains(t))) close(el, false);
    });
  });
})();
