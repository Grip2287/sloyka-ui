// 25 · Графики и 26 · Диаграммы: разметка, масштаб, подписи и подсказки.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { LineChart, AreaChart, BarChart, TrendCard, DonutChart, ShareBar } from '../../../src/react';
import { resetWarnings } from '../../../src/react/core';
import { niceScale, labelTier } from '../../../src/react/components/chart/scale';
import { NATIVE_STYLE_ALLOWED } from '../../../src/check/rules.js';

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => { resetWarnings(); warn = vi.spyOn(console, 'warn').mockImplementation(() => {}); });
afterEach(() => { cleanup(); warn.mockRestore(); });

const $$ = (root: ParentNode, sel: string) => [...root.querySelectorAll(sel)];
/** style как в серверной разметке: DOM в тестах добавляет пробелы и «;» в конце. */
const styleOf = (el: Element) => (el.getAttribute('style') ?? '').replace(/\s+/g, '').replace(/;$/, '');
/** Все style в разметке — только данные, которые разрешены и нативной вёрстке. */
const onlyDataStyles = (root: Element) => {
  for (const el of $$(root, '[style]')) expect(NATIVE_STYLE_ALLOWED.test(`style="${styleOf(el)}"`), styleOf(el)).toBe(true);
};

const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const NET = [
  { name: 'Входящий', values: [4.2, 5.1, 4.8, 6.3, 7.1, 5.2, 4.6] },
  { name: 'Исходящий', values: [1.8, 2.4, 2.1, 2.9, 3.4, 2.2, 1.9] },
];

describe('шкала', () => {
  it('niceScale подбирает круглый верх и 4–5 делений', () => {
    expect(niceScale(7.1)).toEqual({ max: 8, ticks: [0, 2, 4, 6, 8] });
    expect(niceScale(86)).toEqual({ max: 100, ticks: [0, 25, 50, 75, 100] });
    expect(niceScale(342)).toEqual({ max: 400, ticks: [0, 100, 200, 300, 400] });
    expect(niceScale(0)).toEqual({ max: 1, ticks: [0, 1] });
  });
  it('labelTier: подписи по оси прореживаются, края видны', () => {
    // 7 дней: все на широком, через одну — на узком
    expect(DAYS.map((_, i) => labelTier(i, 7))).toEqual([0, 1, 0, 1, 0, 1, 0]);
    // 25 часов: каждые 4 часа на широком, каждые 8 — на узком, остальные не выводятся
    const h = Array.from({ length: 25 }, (_, i) => labelTier(i, 25));
    expect(h.flatMap((t, i) => (t === 0 ? [i] : []))).toEqual([0, 8, 16, 24]);
    expect(h.flatMap((t, i) => (t === 1 ? [i] : []))).toEqual([4, 12, 20]);
    expect(h.filter((t) => t === -1)).toHaveLength(18);
  });
});

describe('LineChart', () => {
  it('карточка с заголовком, легендой и линией на каждую серию', () => {
    const { container } = render(<LineChart title="Трафик сети" note="За 7 дней, Гбит/с" labels={DAYS} series={NET} unit=" Гбит/с" />);
    const root = container.firstElementChild!;
    expect(root.className).toBe('sl-card sl-chart');
    expect(root.getAttribute('role')).toBe('figure');
    expect(root.getAttribute('aria-label')).toBe('Трафик сети');
    expect(root.querySelector('.sl-card__title')!.textContent).toBe('Трафик сети');
    expect($$(root, '.sl-chart__legend .sl-chart__legend-item').map((l) => l.textContent)).toEqual(['Входящий', 'Исходящий']);
    const lines = $$(root, '.sl-plot__line');
    expect(lines).toHaveLength(2);
    expect(styleOf(lines[0])).toBe('--c:var(--sl-viz-1)');
    expect(styleOf(lines[1])).toBe('--c:var(--sl-viz-2)');
    // шкала 0–8: первая точка 4,2 → y = 52.5, x = 0
    expect(lines[0].getAttribute('d')!.startsWith('M0 47.5')).toBe(true);
    onlyDataStyles(root);
  });

  it('значение на конце каждой линии, подсказка на каждую точку', () => {
    const { container } = render(<LineChart title="Трафик" labels={DAYS} series={NET} unit=" Гбит/с" />);
    expect($$(container, '.sl-plot__val').map((v) => v.textContent)).toEqual(['4,6', '1,9']);
    const hits = $$(container, '.sl-plot__hit');
    expect(hits).toHaveLength(7);
    const tip = hits[4].querySelector('.sl-chart__tip')!;
    expect(tip.querySelector('.sl-chart__tip-title')!.textContent).toBe('Пт');
    expect($$(tip, '.sl-chart__tip-row').map((r) => r.textContent)).toEqual(['Входящий7,1 Гбит/с', 'Исходящий3,4 Гбит/с']);
    // подсказка справа от точки в левой половине и слева — в правой
    expect(hits[1].querySelector('.sl-chart__tip--right')).not.toBeNull();
    expect(hits[5].querySelector('.sl-chart__tip--left')).not.toBeNull();
  });

  it('для скринридера — данные текстом, рисунок скрыт', () => {
    const { container } = render(<LineChart title="Трафик" labels={DAYS} series={NET} unit=" Гбит/с" />);
    expect(container.querySelector('.sl-plot')!.getAttribute('aria-hidden')).toBe('true');
    const sr = $$(container, '.sl-chart__sr .sl-chart__sr-item').map((l) => l.textContent);
    expect(sr[0]).toBe('Пн: Входящий 4,2 Гбит/с, Исходящий 1,8 Гбит/с');
  });

  it('одна серия — без легенды', () => {
    const { container } = render(<LineChart title="Трафик" labels={DAYS} series={[NET[0]]} />);
    expect(container.querySelector('.sl-chart__legend')).toBeNull();
  });
});

describe('AreaChart', () => {
  const HOURS = Array.from({ length: 25 }, (_, i) => `${String(i).padStart(2, '0')}:00`);
  const CPU = [22, 20, 18, 17, 16, 18, 24, 35, 48, 56, 61, 58, 64, 70, 86, 82, 66, 59, 52, 47, 40, 34, 28, 25, 23];
  it('заливка, линия порога с подписью, пик подписан', () => {
    const { container } = render(<AreaChart title="Загрузка процессора" labels={HOURS} values={CPU} unit=" %" threshold={80} thresholdLabel="порог 80 %" />);
    expect(container.querySelector('.sl-plot__area')).not.toBeNull();
    const rule = container.querySelector('.sl-plot__rule')!;
    expect(styleOf(rule)).toBe('--y:80');
    expect(container.querySelector('.sl-plot__rule-label')!.textContent).toBe('порог 80 %');
    const peak = container.querySelector('.sl-plot__val')!;
    expect(peak.textContent).toBe('86 %');
    // пик выше порога — точка цвета предупреждения
    expect(styleOf(container.querySelector('.sl-plot__dot')!)).toContain('--c:var(--sl-warn)');
    expect($$(container, '.sl-plot__x').map((x) => x.textContent)).toEqual(['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00']);
    expect($$(container, '.sl-plot__x--minor').map((x) => x.textContent)).toEqual(['04:00', '12:00', '20:00']);
    onlyDataStyles(container.firstElementChild!);
  });
});

describe('BarChart', () => {
  const D = [212, 248, 231, 290, 264, 180, 152, 236, 270, 301, 255, 342, 198, 176];
  const L = D.map((_, i) => `${17 + i}.11`);
  it('столбик на каждое значение, подписан самый высокий, подсказка в колонке', () => {
    const { container } = render(<BarChart title="События за 14 дней" labels={L} values={D} name="Событий" />);
    const cols = $$(container, '.sl-bars__col');
    expect(cols).toHaveLength(14);
    expect(styleOf(cols[11].querySelector('.sl-bars__bar')!)).toBe('--y:85.5');
    expect(container.querySelector('.sl-plot__val')!.textContent).toBe('342');
    const tip = cols[3].querySelector('.sl-chart__tip')!;
    expect(tip.textContent).toBe('20.11Событий290');
    onlyDataStyles(container.firstElementChild!);
  });
});

describe('TrendCard', () => {
  it('число, изменение и спарклайн с точкой на последнем значении', () => {
    const { container } = render(<TrendCard label="Камер в сети" value={128} delta="+4" deltaTone="ok" note="за неделю" values={[120, 124, 126, 128]} />);
    const root = container.firstElementChild!;
    expect(root.className).toBe('sl-card sl-trend');
    expect(root.querySelector('.sl-trend__value')!.textContent).toBe('128');
    expect(root.querySelector('.sl-trend__delta')!.textContent).toBe('+4 за неделю');
    expect(root.querySelector('.sl-trend__delta-num')!.className).toBe('sl-trend__delta-num sl-trend__delta-num--ok');
    expect(styleOf(root.querySelector('.sl-trend__dot')!)).toBe('--x:100;--y:100');
    onlyDataStyles(root);
  });
  it('неизвестный тон — предупреждение и без цвета', () => {
    const { container } = render(<TrendCard label="x" value={1} delta="+1" deltaTone={'blue' as never} values={[1, 2]} />);
    expect(warn).toHaveBeenCalled();
    expect(container.querySelector('.sl-trend__delta-num')!.className).toBe('sl-trend__delta-num');
  });
});

describe('DonutChart', () => {
  const ITEMS = [
    { label: 'В сети', value: 128, tone: 'ok' as const },
    { label: 'Предупреждение', value: 9, tone: 'warn' as const },
    { label: 'Авария', value: 3, tone: 'crit' as const },
    { label: 'Не в сети', value: 12, tone: 'off' as const },
  ];
  it('сегменты, итог в центре, легенда и подсказка на каждый сегмент', () => {
    const { container } = render(<DonutChart title="Устройства по состоянию" items={ITEMS} totalLabel="устройств" />);
    expect($$(container, '.sl-donut__seg')).toHaveLength(4);
    expect(styleOf(container.querySelector('.sl-donut__seg')!)).toBe('--c:var(--sl-ok)');
    expect(container.querySelector('.sl-donut__total')!.textContent).toBe('152');
    expect($$(container, '.sl-chart__legend-item').map((l) => l.textContent)).toEqual(['В сети128', 'Предупреждение9', 'Авария3', 'Не в сети12']);
    const tips = $$(container, '.sl-donut__tip');
    expect(tips).toHaveLength(4);
    expect(tips[1].textContent).toBe('ПредупреждениеКоличество9 · 6 %');
    onlyDataStyles(container.firstElementChild!);
  });
  it('без тонов — цвета серий по порядку, после третьей — серый', () => {
    const { container } = render(<DonutChart title="Типы" items={[1, 2, 3, 4].map((v) => ({ label: `Т${v}`, value: v }))} />);
    expect($$(container, '.sl-donut__seg').map(styleOf)).toEqual(['--c:var(--sl-viz-1)', '--c:var(--sl-viz-2)', '--c:var(--sl-viz-3)', '--c:var(--sl-off)']);
  });
});

describe('ShareBar', () => {
  it('части, свободный остаток, подписи и подсказки', () => {
    const { container } = render(<ShareBar title="Хранилище" note="8 ТБ" total={8} unit=" ТБ" items={[
      { label: 'Видео', value: 4.1 }, { label: 'Журналы', value: 1.2 }, { label: 'Резервные копии', value: 0.5 },
    ]} />);
    const segs = $$(container, '.sl-share__seg');
    expect(segs.map(styleOf)).toEqual(['--v:4.1;--c:var(--sl-viz-1)', '--v:1.2;--c:var(--sl-viz-2)', '--v:0.5;--c:var(--sl-viz-3)', '--v:2.2']);
    expect(segs[3].className).toBe('sl-share__seg sl-share__seg--rest');
    expect(container.querySelector('.sl-share__used')!.textContent).toBe('занято 5,8 ТБ');
    expect(segs[1].querySelector('.sl-chart__tip')!.textContent).toBe('ЖурналыОбъём1,2 ТБ · 15 %');
    expect($$(container, '.sl-share__legend-value').map((v) => v.textContent)).toEqual(['4,1 ТБ51 %', '1,2 ТБ15 %', '0,5 ТБ6 %', '2,2 ТБ28 %']);
    onlyDataStyles(container.firstElementChild!);
  });
});
