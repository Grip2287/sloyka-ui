// Даты для DatePicker: строки 'ГГГГ-ММ-ДД' без часовых поясов. Тот же код повторяет src/native/scripts/date-picker.js.

export interface DateRange { from: string; to: string }
export interface GridDay { iso: string; day: number; out: boolean }

export const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
export const MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
export const WEEKDAYS = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];

const pad = (n: number) => String(n).padStart(2, '0');
/** Месяц с 0, как в Date. */
export const toIso = (y: number, m: number, d: number) => {
  const t = new Date(Date.UTC(y, m, d));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
};
export const parse = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return { y: y!, m: m! - 1, d: d! }; };
export const isIso = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
export const addDays = (iso: string, n: number) => { const { y, m, d } = parse(iso); return toIso(y, m, d + n); };
export const todayIso = () => { const t = new Date(); return toIso(t.getFullYear(), t.getMonth(), t.getDate()); };

/** 6 недель с понедельника: дни месяца и хвосты соседних (out). */
export function monthGrid(y: number, m: number): GridDay[] {
  const first = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, i) => {
    const iso = toIso(y, m, i - first + 1);
    return { iso, day: parse(iso).d, out: parse(iso).m !== m };
  });
}

/** «17 ноября 2026». */
export const formatDate = (iso: string) => { const { y, m, d } = parse(iso); return `${d} ${MONTHS_GEN[m]} ${y}`; };

/** «17 – 23 ноября 2026», «28 октября – 3 ноября 2026», «30 декабря 2025 – 2 января 2026». */
export function formatRange(from: string, to: string): string {
  if (from === to) return formatDate(from);
  const a = parse(from), b = parse(to);
  if (a.y !== b.y) return `${formatDate(from)} – ${formatDate(to)}`;
  if (a.m !== b.m) return `${a.d} ${MONTHS_GEN[a.m]} – ${b.d} ${MONTHS_GEN[b.m]} ${b.y}`;
  return `${a.d} – ${b.d} ${MONTHS_GEN[b.m]} ${b.y}`;
}

export const PRESETS = [
  { key: 'today', label: 'Сегодня' }, { key: 'yesterday', label: 'Вчера' }, { key: 'week', label: '7 дней' },
  { key: 'month30', label: '30 дней' }, { key: 'this-month', label: 'Этот месяц' }, { key: 'prev-month', label: 'Прошлый месяц' },
] as const;
export type PresetKey = (typeof PRESETS)[number]['key'];

/** Готовый период относительно сегодняшнего дня. */
export function presetRange(key: PresetKey, today: string): DateRange {
  const { y, m } = parse(today);
  switch (key) {
    case 'today': return { from: today, to: today };
    case 'yesterday': { const d = addDays(today, -1); return { from: d, to: d }; }
    case 'week': return { from: addDays(today, -6), to: today };
    case 'month30': return { from: addDays(today, -29), to: today };
    case 'this-month': return { from: toIso(y, m, 1), to: today };
    case 'prev-month': return { from: toIso(y, m - 1, 1), to: toIso(y, m, 0) };
  }
}
