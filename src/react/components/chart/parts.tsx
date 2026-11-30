// Части, общие для графиков и диаграмм. Разметка = нативный вариант, стили — src/components/chart/chart.css.
import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../core';
import { labelTier, num, r2 } from './scale';

/** style только с данными (координаты и цвет): так же разрешено и в нативной вёрстке. */
export const vars = (v: Record<string, string | number | undefined>): CSSProperties =>
  Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [`--${k}`, typeof x === 'number' ? r2(x) : x])) as CSSProperties;

export interface LegendEntry { name: string; color: string }

/** Голова карточки: заголовок, пояснение и справа — легенда или итог. */
export function ChartHead({ title, note, end }: { title: string; note?: string; end?: ReactNode }) {
  return (
    <div className="sl-card__head">
      <div className="sl-chart__titles">
        <div className="sl-card__title">{title}</div>
        {note && <div className="sl-card__sub">{note}</div>}
      </div>
      {end}
    </div>
  );
}

/** Легенда серий в голове графика; для одной серии не нужна — её называет заголовок. */
export function SeriesLegend({ items, line }: { items: LegendEntry[]; line?: boolean }) {
  if (items.length < 2) return null;
  return (
    <ul className="sl-chart__legend">
      {items.map((it) => (
        <li className="sl-chart__legend-item" key={it.name}>
          <span className={cx('sl-chart__key', line && 'sl-chart__key--line')} style={vars({ c: it.color })} />{it.name}
        </li>
      ))}
    </ul>
  );
}

export interface TipRow { name: string; value: string; color: string; line?: boolean }

/** Подсказка: показывается при наведении (CSS), в разметке есть всегда. */
export function Tip({ title, rows, place, className }: { title: string; rows: TipRow[]; place: string; className?: string }) {
  return (
    <div className={cx('sl-chart__tip', `sl-chart__tip--${place}`, className)}>
      <div className="sl-chart__tip-title">{title}</div>
      {rows.map((r) => (
        <div className="sl-chart__tip-row" key={r.name}>
          <span className="sl-chart__tip-name"><span className={cx('sl-chart__key', r.line && 'sl-chart__key--line')} style={vars({ c: r.color })} />{r.name}</span>
          <b className="sl-chart__tip-value">{r.value}</b>
        </div>
      ))}
    </div>
  );
}

/** Те же данные текстом — для скринридера; рисунок скрыт от него через aria-hidden. */
export function ScreenReaderList({ lines }: { lines: string[] }) {
  return <ul className="sl-chart__sr">{lines.map((l, i) => <li className="sl-chart__sr-item" key={i}>{l}</li>)}</ul>;
}

/** Сетка, подписи шкалы слева и подписи по оси X. `xs` — положение подписи в процентах ширины. */
export function Axes({ ticks, max, labels, xs, target }: { ticks: number[]; max: number; labels: readonly string[]; xs: number[]; target?: number }) {
  return (
    <>
      {ticks.map((t) => <span key={`g${t}`} className={cx('sl-plot__gl', t === 0 && 'sl-plot__gl--base')} style={vars({ y: (t / max) * 100 })} />)}
      {ticks.map((t) => <span key={`y${t}`} className="sl-plot__yl" style={vars({ y: (t / max) * 100 })}>{num(t)}</span>)}
      {labels.map((l, i) => {
        const tier = labelTier(i, labels.length, target);
        if (tier < 0) return null;
        const x = xs[i];
        return (
          <span key={`x${i}`} className={cx('sl-plot__x', x <= 0 && 'sl-plot__x--start', x >= 100 && 'sl-plot__x--end', tier === 1 && 'sl-plot__x--minor')}
            style={vars({ x })}>{l}</span>
        );
      })}
    </>
  );
}

/** Ломаная по точкам в координатах 0–100 (ось Y снизу вверх). */
export const polyline = (pts: Array<[number, number]>): string =>
  pts.map(([x, y], i) => `${i ? 'L' : 'M'}${r2(x)} ${r2(100 - y)}`).join('');

/** Положения точек по оси X: от левого края до правого; одна точка — по центру. */
export const pointXs = (n: number): number[] => Array.from({ length: n }, (_, i) => (n === 1 ? 50 : (i / (n - 1)) * 100));

/** Зона наведения точки: половина шага в обе стороны, у краёв — только внутрь. `cx` — точка внутри зоны, %. */
export function hitZone(x: number, n: number): { x: number; w: number; cx: number } {
  const half = n > 1 ? 50 / (n - 1) : 50;
  const s = Math.max(0, x - half), e = Math.min(100, x + half);
  return { x: s, w: e - s, cx: ((x - s) / (e - s)) * 100 };
}
