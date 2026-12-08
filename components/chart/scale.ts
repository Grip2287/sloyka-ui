// Общее для графиков и диаграмм: шкала, проценты, формат чисел, прореживание подписей.

const fmt = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });
/** Число по-русски: 4,6 · 1 284. */
export const num = (v: number): string => fmt.format(v);

/** Округление координаты до сотых: короткая разметка, одинаковая у React и нативной вёрстки. */
export const r2 = (v: number): number => Math.round(v * 100) / 100;

/** Доля от целого в процентах, целым числом. */
export const share = (v: number, total: number): number => (total > 0 ? Math.round((v / total) * 100) : 0);

/** Круглый верх шкалы и 4–5 делений от нуля: шаг 1, 2, 2,5 или 5 × 10ⁿ. */
export function niceScale(top: number): { max: number; ticks: number[] } {
  if (!(top > 0)) return { max: 1, ticks: [0, 1] };
  const raw = top / 4;
  const p = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw)!;
  const max = Math.ceil(top / step - 1e-9) * step;
  const ticks: number[] = [];
  for (let v = 0; v <= max + step / 2; v += step) ticks.push(r2(v));
  return { max: r2(max), ticks };
}

/**
 * Подпись по оси X: -1 — не выводится, 0 — видна всегда, 1 — прячется на узком графике.
 * На широком — около `target` подписей, на узком — вдвое реже. Первая подпись видна всегда.
 */
export function labelTier(i: number, n: number, target = 6): -1 | 0 | 1 {
  const s = Math.max(1, Math.ceil((n - 1) / target));
  if (i % s !== 0) return -1;
  return i % (2 * s) === 0 ? 0 : 1;
}

/** Цвета серий по порядку; после третьей — серый (больше трёх цветов на графике не различить). */
export const seriesColor = (i: number): string => (i < 8 ? `var(--sl-viz-${i + 1})` : 'var(--sl-off)');

/** Где показать подсказку у точки: справа от неё в левой половине, слева — в правой. */
export const tipSide = (x: number): 'right' | 'left' => (x < 50 ? 'right' : 'left');
