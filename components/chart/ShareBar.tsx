import { cx, defineMeta } from '../../src/core';
import { ChartHead, ScreenReaderList, Tip, vars } from './parts';
import { num, r2, seriesColor, share } from './scale';

export interface ShareItem {
  label: string;
  value: number;
}
export interface ShareBarProps {
  title: string;
  note?: string;
  /** До трёх частей целого (у каждой свой цвет; дальше — серые). */
  items: readonly ShareItem[];
  /** Целое. Без него целое — сумма частей; с ним остаток показывается частью `restLabel`. */
  total?: number;
  restLabel?: string;
  /** Подпись к сумме частей справа в голове: «занято». Показывается, когда задан `total`. */
  usedLabel?: string;
  unit?: string;
  /** Название числа в подсказке. */
  name?: string;
}

export const ShareBar = defineMeta(function ShareBar({ title, note, items, total, restLabel = 'Свободно', usedLabel = 'занято', unit = '', name = 'Объём' }: ShareBarProps) {
  const used = r2(items.reduce((a, it) => a + Math.max(0, it.value), 0));
  const whole = Math.max(total ?? used, used);
  const rest = r2(whole - used);
  const parts = [
    ...items.map((it, i) => ({ label: it.label, value: Math.max(0, it.value), color: seriesColor(i) as string | undefined })),
    ...(total !== undefined && rest > 0 ? [{ label: restLabel, value: rest, color: undefined }] : []),
  ];
  const value = (v: number) => `${num(v)}${unit} · ${share(v, whole)} %`;
  let start = 0;
  return (
    <div className="sl-card sl-chart" role="figure" aria-label={title}>
      <ChartHead title={title} note={note} end={total !== undefined && (
        <span className="sl-card__sub sl-share__used">{usedLabel} <b className="sl-share__used-num">{num(used)}{unit}</b></span>
      )} />
      <div className="sl-share__bar" aria-hidden="true">
        {parts.map((p) => {
          // подсказка по центру части; у краёв полосы — прижата к краю, чтобы не вылезать
          const mid = whole > 0 ? ((start + p.value / 2) / whole) * 100 : 50;
          start += p.value;
          const place = mid < 25 ? 'start' : mid > 75 ? 'end' : 'mid';
          return (
            <div key={p.label} className={cx('sl-share__seg', !p.color && 'sl-share__seg--rest')} style={vars({ v: p.value, c: p.color })}>
              <Tip title={p.label} place={place} rows={[{ name, value: value(p.value), color: p.color ?? 'var(--sl-surface-hover)' }]} />
            </div>
          );
        })}
      </div>
      <dl className="sl-share__legend">
        {parts.map((p) => (
          <div className="sl-share__legend-item" key={p.label}>
            <dt className="sl-share__legend-label">
              <span className={cx('sl-chart__key', !p.color && 'sl-chart__key--rest')} style={p.color ? vars({ c: p.color }) : undefined} />{p.label}
            </dt>
            <dd className="sl-share__legend-value">{num(p.value)}{unit}<span className="sl-share__legend-pct">{share(p.value, whole)} %</span></dd>
          </div>
        ))}
      </dl>
      <ScreenReaderList lines={parts.map((p) => `${p.label}: ${value(p.value)}`)} />
    </div>
  );
}, {
  n: '26', group: 'Диаграммы', name: 'ShareBar', allowed: 'none',
  props: {
    title: { type: 'string', required: true }, note: { type: 'string' },
    items: { type: '{ label, value }[]', required: true }, total: { type: 'number' },
    restLabel: { type: 'string', default: 'Свободно' }, usedLabel: { type: 'string', default: 'занято' },
    unit: { type: 'string', default: '' }, name: { type: 'string', default: 'Объём' },
  },
});
