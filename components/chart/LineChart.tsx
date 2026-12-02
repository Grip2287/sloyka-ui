import { defineMeta } from '../../src/core';
import { Axes, ChartHead, ScreenReaderList, SeriesLegend, Tip, hitZone, pointXs, polyline, vars } from './parts';
import { niceScale, num, seriesColor, tipSide } from './scale';

export interface LineSeries {
  name: string;
  /** По значению на каждую подпись из `labels`; отрицательные считаются нулём. */
  values: readonly number[];
}
export interface LineChartProps {
  title: string;
  note?: string;
  /** Подписи по оси X: дни, часы, даты. */
  labels: readonly string[];
  /** До трёх серий: у каждой свой цвет; четвёртая и дальше — серые. */
  series: readonly LineSeries[];
  /** Единица после числа в подсказке, с пробелом: « Гбит/с», « %». */
  unit?: string;
  /** Верх шкалы; без него — круглое число над максимумом. */
  max?: number;
}

export const LineChart = defineMeta(function LineChart({ title, note, labels, series, unit = '', max }: LineChartProps) {
  const n = labels.length;
  const top = Math.max(0, ...series.flatMap((s) => s.values));
  const scale = niceScale(max ?? top);
  const xs = pointXs(n);
  const y = (v: number) => (Math.max(0, v) / scale.max) * 100;
  const colored = series.map((s, i) => ({ ...s, color: seriesColor(i) }));
  return (
    <div className="sl-card sl-chart" role="figure" aria-label={title}>
      <ChartHead title={title} note={note} end={<SeriesLegend line items={colored.map((s) => ({ name: s.name, color: s.color }))} />} />
      <div className="sl-plot sl-plot--end" aria-hidden="true">
        <Axes ticks={scale.ticks} max={scale.max} labels={labels} xs={xs} />
        <svg className="sl-plot__svg" viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
          {colored.map((s) => (
            <path key={s.name} className="sl-plot__line" style={vars({ c: s.color })} d={polyline(s.values.slice(0, n).map((v, i) => [xs[i], y(v)]))} />
          ))}
        </svg>
        {colored.map((s) => {
          const last = Math.min(n, s.values.length) - 1;
          if (last < 0) return null;
          return [
            <span key={`d${s.name}`} className="sl-plot__dot" style={vars({ x: xs[last], y: y(s.values[last]), c: s.color })} />,
            <span key={`v${s.name}`} className="sl-plot__val" style={vars({ x: xs[last], y: y(s.values[last]) })}>{num(s.values[last])}</span>,
          ];
        })}
        {labels.map((l, i) => {
          const z = hitZone(xs[i], n);
          return (
            <div key={i} className="sl-plot__hit" style={vars({ x: z.x, w: z.w, cx: z.cx })}>
              <span className="sl-plot__cross" />
              {colored.map((s) => i < s.values.length && <span key={s.name} className="sl-plot__hdot" style={vars({ y: y(s.values[i]), c: s.color })} />)}
              <Tip title={l} place={tipSide(xs[i])}
                rows={colored.filter((s) => i < s.values.length).map((s) => ({ name: s.name, value: `${num(s.values[i])}${unit}`, color: s.color, line: true }))} />
            </div>
          );
        })}
      </div>
      <ScreenReaderList lines={labels.map((l, i) => `${l}: ${colored.filter((s) => i < s.values.length).map((s) => `${s.name} ${num(s.values[i])}${unit}`).join(', ')}`)} />
    </div>
  );
}, {
  n: '25', group: 'Графики', name: 'LineChart', allowed: 'none',
  props: {
    title: { type: 'string', required: true }, note: { type: 'string' },
    labels: { type: 'string[]', required: true }, series: { type: '{ name, values: number[] }[]', required: true },
    unit: { type: 'string', default: '' }, max: { type: 'number' },
  },
});
