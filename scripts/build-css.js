// Собирает CSS: dist/styles.css из src/styles.css (основа index.css + components/<имя>/<имя>.css) и копирует шрифты.
// Файл компонента начинается с @import "../../index.css" (так его можно подключить отдельно). Здесь основа
// подключается один раз в начале, а этот импорт из файлов компонентов при сборке убирается.
import { bundleAsync } from 'lightningcss';
import { mkdirSync, writeFileSync, readFileSync, readdirSync, copyFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const targets = { chrome: 111 << 16, safari: (16 << 16) | (4 << 8), firefox: 113 << 16 };
const out = 'dist';
const LAYERS = '@layer sl.reset, sl.tokens, sl.base, sl.components;';
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'fonts'), { recursive: true });

const BASE_IMPORT = /^@import "\.\.\/\.\.\/index\.css";\r?\n/m;
const { code } = await bundleAsync({
  filename: 'src/styles.css', targets,
  resolver: { read: (file) => readFileSync(file, 'utf8').replace(BASE_IMPORT, '') },
});
// порядок слоёв объявляем явно в начале файла: так стили сайта вне слоёв всегда сильнее
writeFileSync(join(out, 'styles.css'), `${LAYERS}\n${code}`);
for (const f of readdirSync('fonts')) copyFileSync(join('fonts', f), join(out, 'fonts', f));
console.log('css: dist/styles.css + fonts');
