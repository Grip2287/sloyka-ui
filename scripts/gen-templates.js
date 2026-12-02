// Шаблоны страниц: из src/templates/<имя>/ собираются два варианта.
//   templates/admin/react/     — React-исходники для копирования в проект (импорты из 'sloyka')
//   native/templates/admin/    — те же страницы в HTML + CSS (renderToStaticMarkup), ссылки между страницами
// Запускается из `npm run build` после gen-native.js (он очищает native/).
import { build } from 'esbuild';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join, resolve } from 'node:path';
import { formatHtml, normalizeIds } from '../src/native/format.js';

/** '#/…' адреса React-шаблона → файлы нативного шаблона. */
export function nativeHref(hash) {
  const p = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (p.length === 0) return 'index.html';
  if (p[0] === 'login') return 'login.html';
  const one = { orders: 'order', customers: 'customer', products: 'product' }[p[0]];
  if (!one) return 'index.html';
  if (p.length === 1) return `${p[0]}.html`;
  if (p[1] === 'new') return `${one}-new.html`;
  if (p[2] === 'edit') return `${one}-edit.html`;
  return `${one}.html`;
}

/** Поведение React, которого в HTML нет: подтверждение — через modal.js и confirm.js, вход — переход на обзор. */
export function nativePage(html) {
  let n = 0;
  return html
    .replace(/href="(#\/[^"]*)"/g, (_, h) => `href="${nativeHref(h)}"`)
    // строки таблиц кликаются только в React; в HTML переход — ссылкой в ячейке
    .replace(/ class="sl-table__row--click" tabindex="0"/g, '')
    .replace(/<div class="sl-date(?=[ "])/g, '<div data-today="2026-11-30" class="sl-date')
    // confirm.js включает «Удалить», когда введён текст из data-sl-require
    .replace(/(<span class="sl-label">Введите (.+?), чтобы подтвердить<\/span><input class="sl-input")/g, '$1 data-sl-require="$2"')
    .replace(/<form class="sl-login">/, '<form class="sl-login" action="index.html">')
    .replace(/<button class="sl-btn sl-btn--danger" type="button">([\s\S]*?)<\/button>(<dialog class="sl-modal sl-confirm")/g, (_, inner, dlg) => {
      const id = `delete-confirm${++n > 1 ? `-${n}` : ''}`;
      return `<button class="sl-btn sl-btn--danger" type="button" data-sl-open="${id}">${inner}</button>${dlg} id="${id}"`;
    })
    .replace(/(<dialog class="sl-modal sl-confirm"[\s\S]*?)<button type="button" class="sl-btn sl-btn--ghost">/g, '$1<button type="button" class="sl-btn sl-btn--ghost" data-sl-close="">');
}

/** Скрипты Sloyka, которые нужны странице: только для компонентов, что на ней есть. */
export function scriptsFor(html) {
  const s = [];
  if (html.includes('sl-shell')) s.push('shell.js');
  if (html.includes('data-sl-theme-toggle')) s.push('theme.js');
  if (html.includes('sl-date')) s.push('date-picker.js');
  if (html.includes('sl-confirm')) s.push('modal.js', 'confirm.js');
  return s;
}

export async function generate({ root = process.cwd(), write = true } = {}) {
  const src = resolve(root, 'src/templates/admin');
  const out = resolve(root, 'node_modules/.cache', `sloyka-templates-${process.pid}-${Date.now()}.mjs`);
  await build({
    entryPoints: [join(src, 'native-pages.tsx')], bundle: true, platform: 'node', format: 'esm',
    jsx: 'automatic', outfile: out, external: ['react', 'react-dom'], logLevel: 'silent',
    define: { 'process.env.NODE_ENV': '"production"' }, nodePaths: [resolve(root, 'node_modules')],
  });
  const { createRequire } = await import('node:module');
  const { renderToStaticMarkup } = createRequire(resolve(root, 'package.json'))('react-dom/server');
  const { PAGES } = await import(pathToFileURL(out).href);
  rmSync(out, { force: true });

  const pages = PAGES.map((p) => {
    const body = formatHtml(nativePage(normalizeIds(renderToStaticMarkup(p.node))));
    const scripts = scriptsFor(body);
    const html = `<!doctype html>
<!-- Sloyka · шаблон «Админка магазина» · ${p.title}. Сгенерировано из src/templates/admin, не править руками. -->
<!-- Пути ниже — для node_modules/sloyka/native/templates/admin/. Скопировали страницу к себе — поправьте пути к styles.css и скриптам. -->
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${p.title} · SLOYKA</title>
<script src="../../theme-head.js"></script>
<link rel="stylesheet" href="../../../dist/styles.css">
</head>
<body>
${body}
${scripts.map((f) => `<script src="../../${f}"></script>`).join('\n')}
</body>
</html>
`;
    return { file: p.file, title: p.title, html, body, scripts };
  });

  if (write) {
    const nativeDir = resolve(root, 'native/templates/admin');
    rmSync(nativeDir, { recursive: true, force: true });
    mkdirSync(nativeDir, { recursive: true });
    for (const p of pages) writeFileSync(join(nativeDir, p.file), p.html);

    const reactDir = resolve(root, 'templates/admin/react');
    rmSync(resolve(root, 'templates/admin'), { recursive: true, force: true });
    mkdirSync(reactDir, { recursive: true });
    for (const f of readdirSync(src).filter((f) => /\.tsx?$/.test(f) && f !== 'native-pages.tsx' && !f.endsWith('.stories.tsx'))) {
      writeFileSync(join(reactDir, f), readFileSync(join(src, f), 'utf8').replace(/from '\.\.\/\.\.\/\.\.\/index'/g, "from 'sloyka'"));
    }
    writeFileSync(join(reactDir, 'main.tsx'), `// Точка входа: подключите в index.html как <script type="module" src="/src/main.tsx">.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'sloyka/styles.css';
import { AdminTemplate } from './AdminApp';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AdminTemplate />
  </StrictMode>,
);
`);
    cpSync(join(src, 'README.md'), resolve(root, 'templates/admin/README.md'));
  }
  return pages;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const pages = await generate();
  console.log(`templates: админка — ${pages.length} HTML-страниц → native/templates/admin/, React → templates/admin/react/`);
}
