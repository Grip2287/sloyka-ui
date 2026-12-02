// Нативные компоненты (HTML + CSS): разметка получается из React-компонентов через renderToStaticMarkup,
// поэтому она всегда совпадает с React. Запускается из `npm run build` после gen-manifest.
//   components/<папка>/<папка>.html — фрагменты всех компонентов папки, рядом с их CSS, React и скриптом
//   native/<компонент>.html      — те же фрагменты по одному компоненту (прежние пути, для совместимости)
//   native/<скрипт>.js           — копии скриптов поведения из components/<папка>/<скрипт>.js
//   native/components.json       — то же для программ
//   agents/native-components.md  — справочник для ИИ-агентов
import { build } from 'esbuild';
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';

export { slug, normalizeIds, formatHtml } from '../src/native/format.js';
import { normalizeIds, formatHtml, slug } from '../src/native/format.js';

/** Папка каждого компонента: где лежит его defineMeta (`name: 'Button'` в components/button/Button.tsx). */
export function componentFolders(root = process.cwd()) {
  const dir = resolve(root, 'components');
  const map = {};
  for (const d of readdirSync(dir)) {
    for (const f of readdirSync(join(dir, d)).filter((f) => /\.tsx?$/.test(f) && !f.includes('.stories.'))) {
      for (const m of readFileSync(join(dir, d, f), 'utf8').matchAll(/\bname: '([A-Z][\w.]*)'/g)) map[m[1]] ??= d;
    }
  }
  return map;
}

/** Скрипты поведения: components/<папка>/<имя>.js. */
export function scriptFiles(root = process.cwd()) {
  const dir = resolve(root, 'components');
  const out = {};
  for (const d of readdirSync(dir)) for (const f of readdirSync(join(dir, d)).filter((f) => f.endsWith('.js'))) out[f] = join(dir, d, f);
  return out;
}

export async function generate({ root = process.cwd(), write = true } = {}) {
  const out = resolve(root, 'node_modules/.cache', `sloyka-native-${process.pid}-${Date.now()}.mjs`);
  await build({
    entryPoints: [resolve(root, 'src/native/samples.tsx')], bundle: true, platform: 'node', format: 'esm',
    jsx: 'automatic', outfile: out, external: ['react', 'react-dom'], logLevel: 'silent',
    define: { 'process.env.NODE_ENV': '"production"' },
    nodePaths: [resolve(root, 'node_modules')],
  });
  const { createRequire } = await import('node:module');
  const req = createRequire(resolve(root, 'package.json'));
  const { renderToStaticMarkup } = req('react-dom/server');
  const { SAMPLES, SCRIPTS, themeScriptSource } = await import(pathToFileURL(out).href);
  rmSync(out, { force: true });

  const manifest = JSON.parse(readFileSync(resolve(root, 'components.json'), 'utf8'));
  const folders = componentFolders(root);
  const result = [];
  for (const [name, meta] of Object.entries(manifest.components)) {
    const samples = SAMPLES[name];
    if (!samples?.length) throw new Error(`Sloyka native: у компонента ${name} нет нативного примера в src/native/samples.tsx`);
    // id нумеруются сквозь все варианты компонента: фрагменты можно ставить на одну страницу.
    const SEP = '<!--sl-sample-->';
    const raw = normalizeIds(samples.map((s) => (s.post ? s.post(renderToStaticMarkup(s.node)) : renderToStaticMarkup(s.node))).join(SEP)).split(SEP);
    const items = samples.map((s, i) => ({ title: s.title, html: formatHtml(raw[i]) }));
    const script = SCRIPTS[name];
    const folder = folders[name];
    if (!folder) throw new Error(`Sloyka native: не нашёл папку компонента ${name} в components/`);
    result.push({ name, n: meta.n, group: meta.group, folder, file: `${slug(name)}.html`, script: script?.file, scriptNeeds: script?.needs, scriptAbout: script?.about, samples: items });
  }

  if (write) {
    const dir = resolve(root, 'native');
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    for (const c of result) {
      const head = `<!-- Sloyka · ${c.n} · ${c.name}. Сгенерировано из React-компонента, не править руками. -->\n` +
        `<!-- Стили: <link rel="stylesheet" href="…/sloyka/dist/styles.css">${c.script ? `. Поведение: <script src="…/sloyka/native/${c.script}"></script>` : ''} -->\n`;
      writeFileSync(join(dir, c.file), head + c.samples.map((s) => `\n<!-- ${s.title} -->\n${s.html}\n`).join(''));
    }
    // Скрипты лежат в папках компонентов; в native/ — их копии по прежним путям.
    for (const [f, file] of Object.entries(scriptFiles(root))) writeFileSync(join(dir, f), readFileSync(file, 'utf8'));
    for (const [folder, html] of Object.entries(folderHtml(result, root))) writeFileSync(resolve(root, 'components', folder, `${folder}.html`), html);
    writeFileSync(join(dir, 'theme-head.js'), `/* Sloyka · 00 · ThemeScript — ставится в <head> до стилей: тема применяется до первой отрисовки, без мигания. */
${themeScriptSource()};
`);
    writeFileSync(join(dir, 'components.json'), JSON.stringify({ name: 'sloyka', version: manifest.version, components: result }, null, 2) + '\n');
    mkdirSync(resolve(root, 'agents'), { recursive: true });
    writeFileSync(resolve(root, 'agents/native-components.md'), renderMd(result, manifest.version));
  }
  return result;
}

/** components/<папка>/<папка>.html: фрагменты всех компонентов папки — рядом с её CSS, React и скриптом. */
export function folderHtml(result, root = process.cwd()) {
  const by = {};
  for (const c of result) (by[c.folder] ??= []).push(c);
  const scripts = scriptFiles(root);
  // Свой скрипт — './x.js', чужой (окну подтверждения нужен modal.js) — '../modal/modal.js'.
  const scriptPath = (folder, f) => {
    const owner = scripts[f] ? scripts[f].split(/[\\/]/).slice(-2, -1)[0] : folder;
    return owner === folder ? `./${f}` : `../${owner}/${f}`;
  };
  const out = {};
  for (const [folder, list] of Object.entries(by)) {
    const css = existsSync(resolve(root, 'components', folder, `${folder}.css`));
    const own = [...new Set(list.flatMap((c) => [...(c.scriptNeeds ?? []), ...(c.script ? [c.script] : [])]))];
    const head = `<!-- Sloyka · ${list.map((c) => c.name).join(', ')}. Сгенерировано из React-компонентов этой папки (npm run build), не править руками. -->\n` +
      `<!-- Стили: ${css ? `<link rel="stylesheet" href="${folder}.css"> (сам подключает ../../index.css) или ` : ''}<link rel="stylesheet" href="…/sloyka/dist/styles.css">` +
      (own.length ? `. Поведение: ${own.map((f) => `<script src="${scriptPath(folder, f)}"></script>`).join(' ')}` : '') + ' -->\n';
    out[folder] = head + list.map((c) => c.samples.map((s) => `\n<!-- ${c.name} · ${s.title} -->\n${s.html}\n`).join('')).join('');
  }
  return out;
}

function renderMd(list, version) {
  const out = [
    '# Нативные компоненты Sloyka (HTML + CSS) — справочник',
    '',
    `Сгенерировано из React-компонентов (sloyka ${version}). Не править руками. Разметка совпадает с React один в один.`,
    '',
    'Подключение на странице:',
    '',
    '```html',
    '<link rel="stylesheet" href="node_modules/sloyka/dist/styles.css">',
    '<script src="node_modules/sloyka/native/theme-head.js"></script>   <!-- в <head>, тема без мигания -->',
    '<!-- в конце <body> — только скрипты тех компонентов, что есть на странице: -->',
    '<script src="node_modules/sloyka/native/modal.js"></script>',
    '```',
    '',
    'Правила: копируй разметку как есть; меняй только тексты, ссылки, `name`, `value`, `id` и количество повторяющихся элементов (строки, пункты, карточки). Свои классы, `style`, `<style>` для `.sl-*` и свои теги вне этих фрагментов запрещены. Свой JS — только обработчики событий (`addEventListener`, отправка данных), не меняющие вид.',
    '',
  ];
  let group = '';
  for (const c of list) {
    if (c.group !== group) { group = c.group; out.push(`## ${c.n} · ${group}`, ''); }
    out.push(`### ${c.name}`, '', `Файл: \`native/${c.file}\`.${c.script ? ` Скрипт: \`native/${c.script}\` — ${c.scriptAbout}` : ' Скрипт не нужен.'}`, '');
    for (const s of c.samples) out.push(`**${s.title}**`, '', '```html', s.html, '```', '');
  }
  return out.join('\n');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const list = await generate();
  console.log(`native: ${list.length} компонентов → native/, agents/native-components.md`);
}
