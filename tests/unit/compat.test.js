// Старые браузеры: стенды, киоски, рабочие места без обновлений. Нижняя граница поддержки —
// Chrome / Edge / Яндекс Браузер / Opera 88+, Firefox 84+, Safari 14.1+ (iOS 14.5+); см. src/browsers.js.
// Что ломает страницу целиком в таких браузерах — и что здесь не допускается в собранном пакете:
//   • @layer — браузер без слоёв выбрасывает весь блок, страница остаётся без стилей;
//   • color-mix вне @supports и dvh без запасного vh;
//   • отдельные translate / scale / rotate (Chrome до 104) — меню телефона не уезжает за край, подсказки съезжают;
//   • :has() и :focus-visible в одном списке селекторов с другими — старый браузер выбрасывает весь список;
//   • синтаксис JS новее ES2020 и новые методы (at, hasOwn, structuredClone, replaceAll, findLast…).
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'acorn';
import { BROWSERS, lightningTargets, esbuildTargets, browserslist } from '../../src/browsers.js';

const css = readFileSync('dist/styles.css', 'utf8');
/** Правила вида `селектор { объявления }` без вложенных блоков (@media и т. п. раскрываются). */
const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim(), body: m[2] }));
const decls = (body) => body.split(';').map((d) => d.trim()).filter(Boolean).map((d) => {
  const i = d.indexOf(':');
  return { prop: d.slice(0, i).trim(), value: d.slice(i + 1).trim() };
});

/** Все .js собранного пакета: React-модули и скрипты нативных компонентов. */
function jsFiles() {
  const out = [];
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.js')) out.push(p);
    }
  };
  walk('dist');
  walk('native');
  return out.filter((f) => !/[\\/]check[\\/]/.test(f)); // dist/check — CLI для Node, не для браузера
}

describe('поддержка старых браузеров', () => {
  it('browserslist — те же версии для Next.js, Webpack и CRA', () => {
    expect(browserslist()).toEqual(['chrome >= 88', 'edge >= 88', 'firefox >= 84', 'safari >= 14.1', 'ios_saf >= 14.5']);
    expect(browserslist().join(', ')).toContain(`chrome >= ${BROWSERS.chrome}`);
  });

  it('нижняя граница одна для CSS и JS', () => {
    expect(BROWSERS).toEqual({ chrome: 88, edge: 88, firefox: 84, safari: 14.1, ios: 14.5 });
    expect(lightningTargets().chrome).toBe(88 << 16);
    expect(lightningTargets().safari).toBe((14 << 16) | (1 << 8));
    expect(esbuildTargets()).toEqual(['chrome88', 'edge88', 'firefox84', 'safari14.1', 'ios14.5']);
  });

  it('в dist/styles.css нет @layer: старый браузер выбросил бы стили целиком', () => {
    expect(css).not.toMatch(/@layer\b/);
    expect(css.length).toBeGreaterThan(50000);
  });

  it('порядок слоёв сохранён: сброс → токены → база → компоненты', () => {
    const at = (s) => css.indexOf(s);
    expect(at('box-sizing: border-box')).toBeGreaterThan(-1);
    expect(at('box-sizing: border-box')).toBeLessThan(at('--sl-bg:'));
    expect(at('--sl-bg:')).toBeLessThan(at(':focus-visible'));
    expect(at(':focus-visible')).toBeLessThan(at('.sl-btn {'));
  });

  it('color-mix — только внутри @supports', () => {
    // объявление с var() старый браузер не выбрасывает при разборе, а сбрасывает уже при расчёте — поэтому
    // запасное значение перед смесью не помогло бы, смесь подключается только через @supports
    let rest = css;
    for (let at = rest.indexOf('@supports'); at >= 0; at = rest.indexOf('@supports', at + 1)) {
      const open = rest.indexOf('{', at);
      if (!rest.slice(at, open).includes('color-mix')) continue;
      let depth = 0, end = open;
      for (; end < rest.length; end++) { if (rest[end] === '{') depth++; else if (rest[end] === '}' && --depth === 0) break; }
      rest = rest.slice(0, at) + rest.slice(end + 1);
    }
    expect(rest).not.toContain('color-mix(');
    expect(css).toContain('color-mix(');
  });

  it('нет отдельных translate / scale / rotate — только transform', () => {
    const bad = rules.flatMap((r) => decls(r.body).filter((x) => ['translate', 'scale', 'rotate'].includes(x.prop)).map((x) => `${r.sel} { ${x.prop} }`));
    expect(bad).toEqual([]);
    expect(css).not.toMatch(/transition:[^;}]*\b(translate|scale|rotate)\b/);
  });

  it(':has() и :focus-visible не делят список селекторов с другими', () => {
    const bad = [];
    for (const r of rules) {
      if (r.sel.startsWith('@')) continue;
      const parts = r.sel.split(/,(?![^(]*\))/).map((s) => s.trim());
      if (parts.length < 2) continue;
      for (const f of [':has(', ':focus-visible']) {
        const n = parts.filter((p) => p.includes(f)).length;
        if (n && n < parts.length) bad.push(r.sel);
      }
    }
    expect(bad).toEqual([]);
  });

  it('JS пакета — синтаксис не новее ES2020 и без новых методов', () => {
    const files = jsFiles();
    expect(files.length).toBeGreaterThan(50);
    const NEW_API = /\.at\(-?\d|Object\.hasOwn\(|structuredClone\(|\.replaceAll\(|\.findLast(Index)?\(|\.toSorted\(|\.toReversed\(|\.toSpliced\(|crypto\.randomUUID\(|Array\.fromAsync\(|Promise\.withResolvers\(/;
    for (const f of files) {
      const code = readFileSync(f, 'utf8');
      expect(() => parse(code, { ecmaVersion: 2020, sourceType: f.includes('native') ? 'script' : 'module' }), f).not.toThrow();
      expect(code, f).not.toMatch(NEW_API);
    }
  });
});

describe('старые браузеры: раскладка без :has() и @container, высота без dvh', () => {
  it('у каждого @container есть запасной @media для браузеров без контейнерных запросов', async () => {
    const n = (css.match(/@container\b/g) || []).length;
    expect(n).toBeGreaterThan(0);
    // по одному запасному блоку на каждый @container, плюс ручные (графики в сетке — chart.css)
    expect((css.match(/@supports not \(container-type: inline-size\)/g) || []).length).toBeGreaterThanOrEqual(n);
    expect(css).toMatch(/@media \(min-width: 768px\) and \(max-width: 1023px\) \{\s*\.sl-grid--cols-2 \.sl-donut-wrap/);
    expect(css).toMatch(/@supports not \(container-type: inline-size\) \{\s*@media \(max-width: 520px\)/);
    const { containerFallbacks } = await import('../../scripts/flatten-layers.js');
    expect(containerFallbacks('@container (width <= 400px) {\n  .a { b: c; }\n}\n')).toContain('@media (max-width: 400px)');
    expect(containerFallbacks('@container (width >= 30em) { .a { b: c; } }')).toContain('@media (min-width: 30em)');
  });

  it('dvh — только внутри @supports (height: 100dvh): минификатор сайта не выбросит запасной vh', () => {
    let rest = css;
    for (let at = rest.indexOf('@supports (height: 100dvh)'); at >= 0; at = rest.indexOf('@supports (height: 100dvh)')) {
      let depth = 0, end = rest.indexOf('{', at);
      for (; end < rest.length; end++) { if (rest[end] === '{') depth++; else if (rest[end] === '}' && --depth === 0) break; }
      rest = rest.slice(0, at) + rest.slice(end + 1);
    }
    expect(css).toContain('100dvh');
    expect(rest).not.toContain('dvh');
  });

  it('подвал каркаса раскладывается по атрибуту data-footer, а не только по :has()', () => {
    expect(css).toMatch(/\.sl-shell\[data-footer\] \{\s*grid-template-rows: 56px 1fr auto;/);
    expect(css).toMatch(/\.sl-shell\[data-footer\] > \.sl-shell__nav \{\s*grid-row: 2 \/ 4;/);
  });

  it('фокус поля заметен без color-mix: рамка цвета фокуса и обводка', () => {
    const r = rules.find((x) => x.sel.startsWith('.sl-input:focus') && !/color-mix/.test(x.body));
    expect(r.body).toMatch(/border-color: var\(--sl-focus\)/);
    expect(r.body).toMatch(/box-shadow: 0 0 0 1px var\(--sl-focus\)/);
  });
});

describe('верхняя панель на телефоне', () => {
  it('разделитель прячется вместе с заголовком', () => {
    expect(css).toMatch(/\.sl-topbar__title, \.sl-topbar__sep[^{}]*\{\s*display: none/);
  });
});
