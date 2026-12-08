import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ThemeProvider, DonutChart, LineChart } from '../../../index';
import { resetWarnings } from '../../../src/core';

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => { resetWarnings(); warn = vi.spyOn(console, 'warn').mockImplementation(() => {}); });
afterEach(() => { cleanup(); warn.mockRestore(); delete document.documentElement.dataset.palette; });

const styleOf = (el: Element) => (el.getAttribute('style') ?? '').replace(/\s+/g, '').replace(/;$/, '');
const PALETTES = ['calm', 'contrast', 'vivid', 'mono'];

describe('Палитры графиков', () => {
  it('кольцо: все 8 частей своего цвета', () => {
    const items = Array.from({ length: 8 }, (_, i) => ({ label: `Т${i}`, value: 9 - i }));
    const { container } = render(<DonutChart title="Типы" items={items} />);
    const segs = [...container.querySelectorAll('.sl-donut__seg')].map(styleOf);
    expect(segs).toEqual(Array.from({ length: 8 }, (_, i) => `--c:var(--sl-viz-${i + 1})`));
  });
  it('линии: 8 цветов, девятая — серая', () => {
    const series = Array.from({ length: 9 }, (_, i) => ({ name: `С${i}`, values: [1, 2] }));
    const { container } = render(<LineChart title="Л" labels={['a', 'b']} series={series} />);
    const lines = [...container.querySelectorAll('.sl-plot__line')].map(styleOf);
    expect(lines[4]).toBe('--c:var(--sl-viz-5)');
    expect(lines[8]).toBe('--c:var(--sl-off)');
  });
  it('в index.css: 8 цветов в каждой теме и палитры для светлой и тёмной', () => {
    const css = readFileSync(join(process.cwd(), 'index.css'), 'utf8');
    for (let i = 1; i <= 8; i++) expect(css.match(new RegExp(`--sl-viz-${i}: +#`, 'g'))).toHaveLength(3);
    for (const p of PALETTES) {
      expect(css).toContain(`[data-palette="${p}"], [data-palette="${p}"] [data-theme] {`);
      for (let i = 1; i <= 8; i++) expect(css.match(new RegExp(`--sl-pal-${p}-${i}: #`, 'g'))).toHaveLength(3);
    }
  });
  it('ThemeProvider palette ставит data-palette на <html>', () => {
    render(<ThemeProvider palette="calm"><span /></ThemeProvider>);
    expect(document.documentElement.dataset.palette).toBe('calm');
    cleanup();
    render(<ThemeProvider><span /></ThemeProvider>);
    expect(document.documentElement.dataset.palette).toBeUndefined();
  });
  it('неизвестная палитра — предупреждение, атрибута нет', () => {
    render(<ThemeProvider palette={'neon' as never}><span /></ThemeProvider>);
    expect(document.documentElement.dataset.palette).toBeUndefined();
    expect(warn).toHaveBeenCalled();
  });
});
