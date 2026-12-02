import { defineMeta, pick, cx } from '../../src/core';

const SIZES = ['sm', 'lg'] as const;

export interface SpinnerProps {
  size?: (typeof SIZES)[number];
  /** Что загружается. В блоке видна, в строке — только для скринридера. */
  label?: string;
  /** Блок по центру с подписью: на месте списка или карточки, пока данных нет. */
  block?: boolean;
}

function SpinnerImpl({ size, label = 'Загрузка', block }: SpinnerProps) {
  const s = pick('Spinner', 'size', size, SIZES, block ? 'lg' : 'sm');
  const cls = cx('sl-spinner', s === 'lg' && 'sl-spinner--lg');
  if (block) return <div className="sl-loading" role="status"><span className={cls} aria-hidden="true" />{label}</div>;
  return <span className={cls} role="status" aria-label={label} />;
}
export const Spinner = defineMeta(SpinnerImpl, {
  n: '29', group: 'Загрузка', name: 'Spinner', allowed: 'none',
  props: { size: { type: 'enum', options: SIZES, default: 'sm' }, label: { type: 'string', default: 'Загрузка' }, block: { type: 'boolean' } },
});

const VARIANTS = ['text', 'card', 'table'] as const;
/** Ширины полос по кругу: строки разной длины выглядят как текст. */
const WIDTHS = ['w80', 'w60', 'w90', 'w40'] as const;

export interface SkeletonProps {
  /** text — строки, card — карточка с заголовком, table — строки таблицы. */
  variant?: (typeof VARIANTS)[number];
  /** Строк текста (text, card). */
  lines?: number;
  /** Строк таблицы (table). */
  rows?: number;
  /** Колонок таблицы (table). */
  columns?: number;
}

function SkeletonImpl({ variant, lines, rows = 3, columns = 3 }: SkeletonProps) {
  const v = pick('Skeleton', 'variant', variant, VARIANTS, 'text');
  const bars = (n: number, from = 0) => Array.from({ length: n }, (_, i) => <span key={i} className={`sl-skel sl-skel--${WIDTHS[(i + from) % WIDTHS.length]}`} />);
  const busy = { 'aria-busy': true, role: 'status', 'aria-label': 'Загрузка' } as const;
  if (v === 'card') {
    return (
      <div className="sl-card sl-skeleton" {...busy}>
        <div className="sl-skeleton__head"><span className="sl-skel sl-skel--avatar" /><div><span className="sl-skel sl-skel--title" /><span className="sl-skel sl-skel--w40" /></div></div>
        {bars(lines ?? 2)}
      </div>
    );
  }
  if (v === 'table') {
    return (
      <div className="sl-skeleton sl-skeleton--table" {...busy}>
        {Array.from({ length: rows }, (_, r) => <div key={r} className="sl-skeleton__row">{bars(columns, r)}</div>)}
      </div>
    );
  }
  return <div className="sl-skeleton" {...busy}>{bars(lines ?? 3)}</div>;
}
export const Skeleton = defineMeta(SkeletonImpl, {
  n: '29', group: 'Загрузка', name: 'Skeleton', allowed: 'none',
  props: {
    variant: { type: 'enum', options: VARIANTS, default: 'text' }, lines: { type: 'number' }, rows: { type: 'number', default: 3 },
    columns: { type: 'number', default: 3 },
  },
});
