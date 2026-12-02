import { defineMeta } from '../../src/core';
import { Axes, ChartHead, ScreenReaderList, Tip, hitZone, pointXs, polyline, vars } from './parts';
import { niceScale, num, r2, tipSide } from './scale';

export interface AreaChartProps {
  title: string;
  note?: string;
  labels: readonly string[];
  /** По значению на каждую подпись; отрицательные считаются нулём. */
  values: readonly number[];
  /** Название величины в подсказке. */
  name?: string;
  unit?: string;
  max?: number;
  /** Линия порога: пик выше неё отмечается цветом предупреждения. */
  threshold?: number;
  thresholdLabel?: string;
}

export const AreaChart = defineMeta(function AreaChart({ title, note, labels, values, name = 'Значение', unit = '', max, threshold, thresholdLabel }: AreaChartProps) {
  const n = Math.min(labels.length, values.length);
  const vs = values.slice(0, n);
  const scale = niceScale(max ?? Math.max(0, threshold ?? 0, ...vs));
  const xs = pointXs(labels.length);
  const y = (v: number) => (Math.max(0, v) / scale.max) * 100;
  const pts = vs.map((v, i): [number, number] => [xs[i], y(v)]);
  const peak = vs.length ? vs.indexOf(Math.max(...vs)) : -1;
  const color = 'var(--sl-text-2)';
  const peakColor = threshold !== undefined && peak >= 0 && vs[peak] > threshold ? 'var(--sl-warn)' : color;
  return (
    <div className="sl-card sl-chart" role="figure" aria-label={title}>
      <ChartHead title={title} note={note} />
      <div className="sl-plot" aria-hidden="true">
        <Axes ticks={scale.ticks} max={scale.max} labels={labels} xs={xs} />
        <svg className="sl-plot__svg" viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
          {pts.length > 1 && <path className="sl-plot__area" style={vars({ c: color })} d={`${polyline(pts)}L${r2(pts[pts.length - 1][0])} 100L${r2(pts[0][0])} 100Z`} />}
          <path className="sl-plot__line" style={vars({ c: color })} d={polyline(pts)} />
        </svg>
        {threshold !== undefined && [
          <span key="r" className="sl-plot__rule" style={vars({ y: y(threshold) })} />,
          thresholdLabel && <span key="rl" className="sl-plot__rule-label" style={vars({ y: y(threshold) })}>{thresholdLabel}</span>,
        ]}
        {peak >= 0 && [
          <span key="pd" className="sl-plot__dot" style={vars({ x: xs[peak], y: y(vs[peak]), c: peakColor })} />,
          <span key="pv" className="sl-plot__val sl-plot__val--top" style={vars({ x: xs[peak], y: y(vs[peak]) })}>{num(vs[peak])}{unit}</span>,
        ]}
        {vs.map((v, i) => {
          const z = hitZone(xs[i], labels.length);
          return (
            <div key={i} className="sl-plot__hit" style={vars({ x: z.x, w: z.w, cx: z.cx })}>
              <span className="sl-plot__cross" />
              <span className="sl-plot__hdot" style={vars({ y: y(v), c: color })} />
              <Tip title={labels[i]} place={tipSide(xs[i])} rows={[{ name, value: `${num(v)}${unit}`, color, line: true }]} />
            </div>
          );
        })}
      </div>
      <ScreenReaderList lines={vs.map((v, i) => `${labels[i]}: ${num(v)}${unit}`)} />
    </div>
  );
}, {
  n: '25', group: 'Графики', name: 'AreaChart', allowed: 'none',
  props: {
    title: { type: 'string', required: true }, note: { type: 'string' },
    labels: { type: 'string[]', required: true }, values: { type: 'number[]', required: true },
    name: { type: 'string', default: 'Значение' }, unit: { type: 'string', default: '' }, max: { type: 'number' },
    threshold: { type: 'number' }, thresholdLabel: { type: 'string' },
  },
});
