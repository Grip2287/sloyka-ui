import { defineMeta, pick } from '../../src/core';
import { ChartHead, ScreenReaderList, Tip, vars } from './parts';
import { num, r2, seriesColor, share } from './scale';

const TONES = ['ok', 'warn', 'crit', 'off'] as const;

export interface DonutItem {
  label: string;
  value: number;
  /** Цвет состояния. Без него — цвета серий по порядку (после третьей — серый). */
  tone?: (typeof TONES)[number];
}
export interface DonutChartProps {
  title: string;
  note?: string;
  /** До восьми частей; нули и отрицательные не рисуются. */
  items: readonly DonutItem[];
  /** Подпись под итогом в центре: «устройств». */
  totalLabel?: string;
  /** Название числа в подсказке. */
  name?: string;
  unit?: string;
}

const S = 160, R = 74, RI = 54, C = S / 2;
const at = (rad: number, a: number): string => `${r2(C + rad * Math.cos(a))} ${r2(C + rad * Math.sin(a))}`;

/** Сегмент кольца от угла a0 до a1 (радианы, 0 — вправо, по часовой). */
function arc(a0: number, a1: number): string {
  const big = a1 - a0 > Math.PI ? 1 : 0;
  return `M${at(R, a0)}A${R} ${R} 0 ${big} 1 ${at(R, a1)}L${at(RI, a1)}A${RI} ${RI} 0 ${big} 0 ${at(RI, a0)}Z`;
}

export const DonutChart = defineMeta(function DonutChart({ title, note, items, totalLabel, name = 'Количество', unit = '' }: DonutChartProps) {
  const parts = items.slice(0, 8).map((it, i) => {
    const tone = it.tone === undefined ? undefined : pick('DonutChart', 'tone', it.tone, TONES, 'off');
    return { ...it, value: Math.max(0, it.value), color: tone ? `var(--sl-${tone})` : seriesColor(i) };
  });
  const total = parts.reduce((a, p) => a + p.value, 0);
  const gap = parts.filter((p) => p.value > 0).length > 1 ? 2 / R : 0; // зазор 2px между частями
  let a = -Math.PI / 2;
  const segs = parts.map((p) => {
    const sweep = total > 0 ? (2 * Math.PI * p.value) / total : 0;
    // полный круг одной частью — дугой не нарисовать, чуть меньше 360°
    const a0 = a + gap / 2, a1 = a + Math.min(sweep, 2 * Math.PI - 1e-4) - gap / 2;
    const mid = a + sweep / 2;
    a += sweep;
    return { ...p, d: sweep > 0 ? arc(a0, a1) : '', tx: ((C + (R + 6) * Math.cos(mid)) / S) * 100, ty: ((C + (R + 6) * Math.sin(mid)) / S) * 100 };
  });
  const value = (v: number) => `${num(v)}${unit} · ${share(v, total)} %`;
  return (
    <div className="sl-card sl-chart" role="figure" aria-label={title}>
      <ChartHead title={title} note={note} />
      <div className="sl-donut-wrap">
        <div className="sl-donut" aria-hidden="true">
          <svg className="sl-donut__svg" viewBox={`0 0 ${S} ${S}`} focusable="false">
            {segs.map((s) => <path key={s.label} className="sl-donut__seg" style={vars({ c: s.color })} d={s.d} />)}
          </svg>
          <div className="sl-donut__center">
            <span className="sl-donut__total">{num(total)}{unit}</span>
            {totalLabel && <span className="sl-donut__label">{totalLabel}</span>}
          </div>
          <div className="sl-donut__tips">
            {segs.map((s) => (
              <div key={s.label} className="sl-donut__tip" style={vars({ x: s.tx, y: s.ty })}>
                <Tip title={s.label} place="donut" rows={[{ name, value: value(s.value), color: s.color }]} />
              </div>
            ))}
          </div>
        </div>
        <ul className="sl-chart__legend sl-chart__legend--list">
          {parts.map((p) => (
            <li className="sl-chart__legend-item" key={p.label}>
              <span className="sl-chart__legend-name"><span className="sl-chart__key" style={vars({ c: p.color })} />{p.label}</span>
              <b className="sl-chart__legend-value">{num(p.value)}{unit}</b>
            </li>
          ))}
        </ul>
      </div>
      <ScreenReaderList lines={parts.map((p) => `${p.label}: ${value(p.value)}`)} />
    </div>
  );
}, {
  n: '26', group: 'Диаграммы', name: 'DonutChart', allowed: 'none',
  props: {
    title: { type: 'string', required: true }, note: { type: 'string' },
    items: { type: '{ label, value, tone? }[]', required: true },
    totalLabel: { type: 'string' }, name: { type: 'string', default: 'Количество' }, unit: { type: 'string', default: '' },
  },
});
