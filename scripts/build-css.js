// Собирает CSS: dist/styles.css из src/styles.css (основа index.css + components/<имя>/<имя>.css) и копирует шрифты.
// Файл компонента начинается с @import "../../index.css" (так его можно подключить отдельно). Здесь основа
// подключается один раз в начале, а этот импорт из файлов компонентов при сборке убирается.
// Сборка — для старых браузеров (src/browsers.js): lightningcss добавляет префиксы и переписывает новое, а слои
// @layer разворачиваются в обычный CSS с тем же порядком правил — браузер без слоёв иначе выбросил бы стили целиком.
import { bundleAsync } from 'lightningcss';
import { mkdirSync, writeFileSync, readFileSync, readdirSync, copyFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { lightningTargets } from '../src/browsers.js';
import { flattenLayers, containerFallbacks } from './flatten-layers.js';

const targets = lightningTargets();
const out = 'dist';
const LAYERS = '@layer sl.reset, sl.tokens, sl.base, sl.components;';
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'fonts'), { recursive: true });

const BASE_IMPORT = /^@import "\.\.\/\.\.\/index\.css";\r?\n/m;
const { code } = await bundleAsync({
  filename: 'src/styles.css', targets,
  resolver: { read: (file) => readFileSync(file, 'utf8').replace(BASE_IMPORT, '') },
});
// порядок слоёв объявлен явно в начале: по нему flattenLayers раскладывает блоки
writeFileSync(join(out, 'styles.css'), containerFallbacks(flattenLayers(`${LAYERS}\n${code}`)));
for (const f of readdirSync('fonts')) copyFileSync(join('fonts', f), join(out, 'fonts', f));
// sloyka/browsers — те же версии браузеров для сборки сайта (build.target и build.cssTarget в Vite)
copyFileSync('src/browsers.js', join(out, 'browsers.js'));
writeFileSync(join(out, 'browsers.d.ts'), `/** Нижняя граница браузеров Sloyka: { chrome, edge, firefox, safari, ios }. */
export const BROWSERS: { chrome: number; edge: number; firefox: number; safari: number; ios: number };
/** Цели для lightningcss (targets). */
export function lightningTargets(): Record<string, number>;
/** Цели для Vite / esbuild: build.target и build.cssTarget, например ['chrome88', 'edge88', 'firefox84', 'safari14.1', 'ios14.5']. */
export function esbuildTargets(): string[];
/** Те же версии для browserslist (Next.js, Webpack, CRA): ['chrome >= 88', 'edge >= 88', 'firefox >= 84', 'safari >= 14.1', 'ios_saf >= 14.5']. */
export function browserslist(): string[];
`);
console.log('css: dist/styles.css + fonts');
