import { cx, defineMeta, pick } from '../../src/core';
import { polyline, pointXs, vars } from './parts';

const TONES = ['none', 'ok', 'warn', 'crit'] as const;

export interface TrendCardProps {
  label: string;
  value: number | string;
  /** Изменение за период: «+4», «−12 %». */
  delta?: string;
  /** Цвет изменения: хорошо, тревожно, плохо. Решает смысл, а не знак: рост аварий — `crit`. */
  deltaTone?: (typeof TONES)[number];
  /** С чем сравнивали: «за неделю», «ко вчера». */
  note?: string;
  /** Последние значения для спарклайна, по времени слева направо. */
  values: readonly number[];
}

export const TrendCard = defineMeta(function TrendCard({ label, value, delta, deltaTone, note, values }: TrendCardProps) {
  const tone = pick('TrendCard', 'deltaTone', deltaTone, TONES, 'none');
  const lo = Math.min(...values), hi = Math.max(...values);
  const xs = pointXs(values.length);
  const y = (v: number) => (hi > lo ? ((v - lo) / (hi - lo)) * 100 : 50);
  const last = values.length - 1;
  return (
    <div className="sl-card sl-trend">
      <div className="sl-trend__label">{label}</div>
      <div className="sl-trend__row">
        <div className="sl-trend__nums">
          <div className="sl-trend__value">{value}</div>
          {delta && (
            <div className="sl-trend__delta">
              <b className={cx('sl-trend__delta-num', tone !== 'none' && `sl-trend__delta-num--${tone}`)}>{delta}</b>{note ? ` ${note}` : null}
            </div>
          )}
        </div>
        {last >= 0 && (
          <div className="sl-trend__spark" aria-hidden="true">
            <svg className="sl-trend__svg" viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
              <path className="sl-trend__line" d={polyline(values.map((v, i) => [xs[i], y(v)]))} />
            </svg>
            <span className="sl-trend__dot" style={vars({ x: xs[last], y: y(values[last]) })} />
          </div>
        )}
      </div>
    </div>
  );
}, {
  n: '25', group: 'Графики', name: 'TrendCard', allowed: 'none',
  props: {
    label: { type: 'string', required: true }, value: { type: 'number | string', required: true },
    delta: { type: 'string' }, deltaTone: { type: 'enum', options: TONES, default: 'none' },
    note: { type: 'string' }, values: { type: 'number[]', required: true },
  },
});
