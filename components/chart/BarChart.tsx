import { defineMeta } from '../../src/core';
import { Axes, ChartHead, ScreenReaderList, Tip, vars } from './parts';
import { niceScale, num, tipSide } from './scale';

export interface BarChartProps {
  title: string;
  note?: string;
  labels: readonly string[];
  /** По значению на каждую подпись; отрицательные считаются нулём. */
  values: readonly number[];
  /** Название величины в подсказке. */
  name?: string;
  unit?: string;
  max?: number;
}

export const BarChart = defineMeta(function BarChart({ title, note, labels, values, name = 'Значение', unit = '', max }: BarChartProps) {
  const n = Math.min(labels.length, values.length);
  const vs = values.slice(0, n);
  const scale = niceScale(max ?? Math.max(0, ...vs));
  const y = (v: number) => (Math.max(0, v) / scale.max) * 100;
  // подпись по центру своего столбика
  const xs = labels.map((_, i) => ((i + 0.5) / Math.max(1, n)) * 100);
  const peak = vs.length ? vs.indexOf(Math.max(...vs)) : -1;
  const color = 'var(--sl-text-2)';
  return (
    <div className="sl-card sl-chart" role="figure" aria-label={title}>
      <ChartHead title={title} note={note} />
      <div className="sl-plot" aria-hidden="true">
        <Axes ticks={scale.ticks} max={scale.max} labels={labels.slice(0, n)} xs={xs} target={7} />
        <div className="sl-bars">
          {vs.map((v, i) => (
            <div key={i} className="sl-bars__col">
              <span className="sl-bars__bar" style={vars({ y: y(v) })} />
              <Tip title={labels[i]} place={tipSide(xs[i])} rows={[{ name, value: `${num(v)}${unit}`, color }]} />
            </div>
          ))}
        </div>
        {peak >= 0 && <span className="sl-plot__val sl-plot__val--top" style={vars({ x: xs[peak], y: y(vs[peak]) })}>{num(vs[peak])}{unit}</span>}
      </div>
      <ScreenReaderList lines={vs.map((v, i) => `${labels[i]}: ${num(v)}${unit}`)} />
    </div>
  );
}, {
  n: '25', group: 'Графики', name: 'BarChart', allowed: 'none',
  props: {
    title: { type: 'string', required: true }, note: { type: 'string' },
    labels: { type: 'string[]', required: true }, values: { type: 'number[]', required: true },
    name: { type: 'string', default: 'Значение' }, unit: { type: 'string', default: '' }, max: { type: 'number' },
  },
});
