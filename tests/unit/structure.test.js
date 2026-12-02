// Раскладка компонентов: components/<папка>/ — CSS, React, HTML и скрипт поведения рядом; index.css — основа.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { componentFolders, scriptFiles, folderHtml, generate } from '../../scripts/gen-native.js';
import { ICON_PATHS } from '../../components/icon/Icon';

const FOLDERS = readdirSync('components');

describe('components/<папка>/', () => {
  it('каждый CSS компонента подключает основу ../../index.css и описывает правила в слое sl.components', () => {
    for (const d of FOLDERS.filter((d) => existsSync(`components/${d}/${d}.css`))) {
      const css = readFileSync(`components/${d}/${d}.css`, 'utf8');
      expect(css.replace(/^\/\*[\s\S]*?\*\/\s*/, ''), d).toMatch(/^@import "\.\.\/\.\.\/index\.css";/);
      expect(css, d).toContain('@layer sl.components');
    }
  });

  it('index.css — основа: порядок слоёв, шрифт, токены обеих тем, сброс и база', () => {
    const css = readFileSync('index.css', 'utf8');
    expect(css).toContain('@layer sl.reset, sl.tokens, sl.base, sl.components;');
    for (const part of ['@font-face', '@layer sl.tokens', '[data-theme="dark"]', '@layer sl.reset', '@layer sl.base']) expect(css).toContain(part);
  });

  it('в общем dist/styles.css основа один раз, хотя её подключает каждый компонент (нужен build)', () => {
    const css = readFileSync('dist/styles.css', 'utf8');
    expect(css.match(/@font-face/g)).toHaveLength(6);
    expect(css.match(/--sl-bg:/g)).toHaveLength(3); // светлая, тёмная и тёмная по системе
    expect(css).not.toContain('@import');
  });

  it('у каждого компонента есть папка, а у папки с компонентами — сгенерированный <папка>.html, совпадающий со сборкой', async () => {
    const folders = componentFolders();
    const result = await generate({ write: false });
    for (const c of result) expect(folders[c.name], c.name).toBeTruthy();
    for (const [folder, html] of Object.entries(folderHtml(result))) {
      expect(readFileSync(`components/${folder}/${folder}.html`, 'utf8'), `${folder}.html устарел — npm run build`).toBe(html);
    }
  }, 60000);

  it('скрипты поведения лежат в папках компонентов, иконки в них — та же разметка, что у <Icon>', () => {
    const files = scriptFiles();
    expect(Object.keys(files).length).toBeGreaterThan(10);
    const icons = new Set(Object.values(ICON_PATHS).map((p) => `<svg class="sl-ic" viewBox="0 0 16 16" aria-hidden="true">${p}</svg>`));
    for (const [name, file] of Object.entries(files)) {
      const js = readFileSync(file, 'utf8');
      expect(js, name).not.toContain('__SL_ICON_');
      for (const svg of js.match(/<svg class="sl-ic"[^']*?<\/svg>/g) ?? []) expect(icons.has(svg), `${name}: ${svg.slice(0, 60)}…`).toBe(true);
    }
  });
});
