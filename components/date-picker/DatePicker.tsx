'use client';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { defineMeta, pick, cx } from '../../src/core';
import { Icon } from '../icon/Icon';
import {
  MONTHS, WEEKDAYS, PRESETS, addDays, formatDate, formatRange, isIso, monthGrid, parse, presetRange, todayIso,
  type DateRange, type PresetKey,
} from './dates';

export type { DateRange } from './dates';

const MODES = ['single', 'range'] as const;

export interface DatePickerProps {
  label: string;
  /** single — одна дата, range — период «с … по …». */
  mode?: (typeof MODES)[number];
  /** 'ГГГГ-ММ-ДД' для single, { from, to } для range. */
  value?: string | DateRange | null;
  defaultValue?: string | DateRange | null;
  onChange?: (value: string | DateRange) => void;
  /** Готовые периоды слева (только range). */
  presets?: boolean;
  /** Имя для формы: скрытые поля name (single) или name_from и name_to (range). */
  name?: string;
  /** Сегодняшний день, 'ГГГГ-ММ-ДД' (по умолчанию — текущая дата). */
  today?: string;
  placeholder?: string;
  defaultOpen?: boolean;
  /** Пояснение под полем. */
  hint?: string;
  /** Текст ошибки под полем: ставит aria-invalid и связывается с полем, как у Field. */
  error?: string;
}

type Draft = { from: string; to: string } | null;

const asDraft = (v: DatePickerProps['value']): Draft => {
  if (isIso(v)) return { from: v, to: v };
  if (v && typeof v === 'object' && isIso(v.from) && isIso(v.to)) return { from: v.from, to: v.to };
  return null;
};

export const DatePicker = defineMeta(function DatePicker(p: DatePickerProps) {
  const mode = pick('DatePicker', 'mode', p.mode, MODES, 'single');
  const range = mode === 'range';
  const today = isIso(p.today) ? p.today : todayIso();
  const id = useId();
  const [inner, setInner] = useState<Draft>(asDraft(p.defaultValue));
  const value = p.value !== undefined ? asDraft(p.value) : inner;
  const [open, setOpen] = useState(Boolean(p.defaultOpen));
  const [draft, setDraft] = useState<Draft>(value);
  const [picking, setPicking] = useState(false);
  const [preset, setPreset] = useState<PresetKey | null>(null);
  const start = parse(value?.to ?? today);
  const [view, setView] = useState({ y: start.y, m: start.m });
  const [focusIso, setFocusIso] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLButtonElement>(null);

  const show = (next: boolean) => {
    if (next) {
      const s = parse(value?.to ?? today);
      setView({ y: s.y, m: s.m });
      setDraft(value);
      setPicking(false);
      setPreset(null);
    }
    setOpen(next);
  };
  const close = (focus = true) => { setOpen(false); if (focus) field.current?.focus(); };

  // Щелчок вне календаря закрывает его без изменений.
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => { if (root.current && !root.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', down);
    return () => document.removeEventListener('pointerdown', down);
  }, [open]);

  // Фокус на дне после листания месяца стрелками.
  useEffect(() => {
    if (!focusIso || !open) return;
    root.current?.querySelector<HTMLButtonElement>(`[data-date="${focusIso}"]`)?.focus();
  }, [focusIso, view, open]);

  const commit = (d: NonNullable<Draft>) => {
    const out = range ? { from: d.from, to: d.to } : d.from;
    if (p.value === undefined) setInner(d);
    p.onChange?.(out);
  };

  const pickDay = (iso: string) => {
    setPreset(null);
    if (!range) { commit({ from: iso, to: iso }); close(); return; }
    if (!picking || !draft) { setDraft({ from: iso, to: iso }); setPicking(true); return; }
    setDraft(iso < draft.from ? { from: iso, to: draft.from } : { from: draft.from, to: iso });
    setPicking(false);
  };

  const applyPreset = (key: PresetKey) => {
    const r = presetRange(key, today);
    setDraft(r);
    setPicking(false);
    setPreset(key);
    const s = parse(r.to);
    setView({ y: s.y, m: s.m });
  };

  const onDayKey = (e: KeyboardEvent<HTMLButtonElement>, iso: string) => {
    const step = ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 } as Record<string, number>)[e.key];
    if (!step) return;
    e.preventDefault();
    const next = addDays(iso, step);
    const n = parse(next);
    if (n.m !== view.m || n.y !== view.y) setView({ y: n.y, m: n.m });
    setFocusIso(next);
  };

  const shift = (k: number) => setView((v) => { const t = new Date(Date.UTC(v.y, v.m + k, 1)); return { y: t.getUTCFullYear(), m: t.getUTCMonth() }; });

  const days = monthGrid(view.y, view.m);
  const inView = days.filter((d) => !d.out).map((d) => d.iso);
  const tabTarget = [focusIso, draft?.to, draft?.from, today].find((d) => d && inView.includes(d)) ?? inView[0];
  const text = value ? (range ? formatRange(value.from, value.to) : formatDate(value.from)) : (p.placeholder ?? (range ? 'Выберите период' : 'Выберите дату'));

  return (
    <div className={cx('sl-date', range && 'sl-date--range')} ref={root}
      onKeyDown={(e) => { if (e.key === 'Escape' && open) { e.preventDefault(); close(); } }}>
      <span className="sl-label" id={`${id}l`}>{p.label}</span>
      <button type="button" className="sl-date__field" ref={field} aria-haspopup="dialog" aria-expanded={open}
        aria-labelledby={`${id}l ${id}v`} aria-describedby={[p.hint && `${id}h`, p.error && `${id}e`].filter(Boolean).join(' ') || undefined}
        aria-invalid={p.error ? true : undefined} onClick={() => show(!open)}>
        <Icon name="calendar" />
        <span className={cx('sl-date__value', !value && 'sl-date__value--empty')} id={`${id}v`}>{text}</span>
      </button>
      {p.hint && <span className="sl-hint" id={`${id}h`}>{p.hint}</span>}
      {p.error && <span className="sl-error" id={`${id}e`}>{p.error}</span>}
      {p.name && (range
        ? <><input type="hidden" name={`${p.name}_from`} value={value?.from ?? ''} /><input type="hidden" name={`${p.name}_to`} value={value?.to ?? ''} /></>
        : <input type="hidden" name={p.name} value={value?.from ?? ''} />)}
      <div className="sl-date__pop" role="dialog" aria-label={range ? 'Выбор периода' : 'Выбор даты'} hidden={!open}>
        {range && p.presets !== false && (
          <div className="sl-date__presets">
            {PRESETS.map((pr) => (
              <button key={pr.key} type="button" data-preset={pr.key} aria-pressed={preset === pr.key} onClick={() => applyPreset(pr.key)}>{pr.label}</button>
            ))}
          </div>
        )}
        <div className="sl-date__cal">
          <div className="sl-date__nav">
            <button type="button" className="sl-btn sl-btn--ghost sl-btn--sm sl-btn--icon" aria-label="Предыдущий месяц" onClick={() => shift(-1)}><Icon name="chevron-left" /></button>
            <span className="sl-date__month" aria-live="polite">{MONTHS[view.m]} {view.y}</span>
            <button type="button" className="sl-btn sl-btn--ghost sl-btn--sm sl-btn--icon" aria-label="Следующий месяц" onClick={() => shift(1)}><Icon name="chevron-right" /></button>
          </div>
          <div className="sl-date__grid">
            {WEEKDAYS.map((w) => <span key={w} className="sl-date__wd" aria-hidden="true">{w}</span>)}
            {days.map((d) => {
              if (d.out) return <span key={d.iso} className="sl-date__d sl-date__d--out" aria-hidden="true"><span>{d.day}</span></span>;
              const sel = draft && d.iso >= draft.from && d.iso <= draft.to;
              const span = draft && draft.from !== draft.to;
              return (
                <button key={d.iso} type="button" data-date={d.iso} aria-label={formatDate(d.iso)} aria-pressed={Boolean(sel)}
                  aria-current={d.iso === today ? 'date' : undefined} tabIndex={d.iso === tabTarget ? 0 : -1}
                  className={cx('sl-date__d', d.iso === today && 'sl-date__d--today', sel && span && 'sl-date__d--in',
                    draft && d.iso === draft.from && 'sl-date__d--start', draft && d.iso === draft.to && 'sl-date__d--end')}
                  onClick={() => pickDay(d.iso)} onKeyDown={(e) => onDayKey(e, d.iso)}>
                  <span>{d.day}</span>
                </button>
              );
            })}
          </div>
          {range && (
            <div className="sl-date__foot">
              <span className="sl-date__hint">{picking ? 'Выберите конец периода' : 'Выберите начало и конец'}</span>
              <span className="sl-date__acts">
                <button type="button" className="sl-btn sl-btn--ghost sl-btn--sm sl-date__reset" onClick={() => { setDraft(null); setPicking(false); setPreset(null); }}>Сбросить</button>
                <button type="button" className="sl-btn sl-btn--primary sl-btn--sm sl-date__apply" disabled={!draft}
                  onClick={() => { if (draft) { commit(draft); close(); } }}>Применить</button>
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}, {
  n: '30', group: 'Выбор даты', name: 'DatePicker', allowed: 'none',
  props: {
    label: { type: 'string', required: true }, mode: { type: 'enum', options: MODES, default: 'single' },
    value: { type: 'string | { from: string; to: string }' }, defaultValue: { type: 'string | { from: string; to: string }' },
    onChange: { type: 'function' }, presets: { type: 'boolean', default: true }, name: { type: 'string' }, today: { type: 'string' },
    placeholder: { type: 'string' }, defaultOpen: { type: 'boolean' },
    hint: { type: 'string' }, error: { type: 'string' },
  },
});
