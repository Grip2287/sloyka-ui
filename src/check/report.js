// Отчёт для разработчика Sloyka. sloyka-check пишет его сам, когда в проекте есть нарушения, исключения
// (sloyka.allow.json), ошибки разбора или предупреждения: файл передают разработчику библиотеки, чтобы он
// исправил ошибку или добавил недостающий компонент. Когда проект чист, прежний отчёт удаляется.
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { RULE_DOCS } from './rules.js';

export const REPORT_FILE_NAME = 'sloyka-report.md';
/** Метка в начале файла: по ней sloyka-check узнаёт свой отчёт и не трогает чужие файлы. */
export const REPORT_MARK = '<!-- sloyka-report: создан автоматически командой sloyka-check -->';

const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
const where = (v) => `\`${v.file}:${v.line}\``;
const TAG = /<([a-z][a-z0-9-]*)>/;

/** Данные проекта для шапки отчёта: имя из package.json и версия Sloyka (установленная или из зависимостей). */
export function projectInfo(root) {
  const read = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return null; } };
  const pkg = read(join(root, 'package.json')) || {};
  const installed = read(join(root, 'node_modules/sloyka/package.json'));
  const deps = { ...pkg.devDependencies, ...pkg.dependencies };
  return {
    project: pkg.name || root.split(/[\\/]/).filter(Boolean).pop(),
    sloyka: installed?.version || deps.sloyka || 'не найдена',
    date: new Date().toISOString().slice(0, 10),
  };
}

/** Нарушение, которое должна закрыть библиотека: исключение из sloyka.allow.json (запрос на компонент)
 *  или тег, для которого у Sloyka нет подходящего компонента. Остальное исправляется в проекте по совету. */
const fromSloyka = (v) => Boolean(v.reason) || (TAG.test(v.message) && /подходящий компонент/.test(v.message));

/** Сводка по группам: по тегу для нативных тегов, по правилу для остального. */
function summary(items) {
  const groups = new Map();
  for (const v of items) {
    const tag = v.rule === 'no-native-elements' || v.rule === 'native-own-tag' ? (v.message.match(TAG) || [])[1] : null;
    const key = tag ? `tag:${tag}` : `rule:${v.rule}`;
    if (!groups.has(key)) groups.set(key, { tag, rule: v.rule, places: [], reasons: new Set(), message: v.message });
    const g = groups.get(key);
    g.places.push(where(v));
    if (v.reason) g.reasons.add(v.reason);
  }
  return [...groups.values()].map((g) => {
    const what = g.tag ? `**\`<${g.tag}>\`.** ${g.message}` : `**${g.rule}.** ${RULE_DOCS[g.rule] || g.message}`;
    const why = g.reasons.size ? ` Зачем в проекте: ${[...g.reasons].join('; ')}.` : '';
    return `- ${what}${why} Где: ${g.places.join(', ')}.`;
  });
}

/** Текст отчёта (Markdown). result — то, что вернул checkProject. */
export function buildReport(result, info) {
  const { violations = [], allowed = [], warnings = [], errors = [], files = 0 } = result;
  const L = [];
  L.push(REPORT_MARK, '', '# Sloyka: отчёт для разработчика библиотеки', '');
  L.push('Файл создан автоматически командой `sloyka-check`. Передайте его разработчику Sloyka: в нём то, что в проекте пришлось сделать в обход библиотеки или что проверка не пропустила.', '');
  L.push(`- **Проект:** ${info.project}`, `- **Sloyka:** ${info.sloyka}`, `- **Дата:** ${info.date}`, `- **Проверено файлов:** ${files}`);
  L.push(`- **Итог:** нарушений ${violations.length}, исключений ${allowed.length}, ошибок разбора ${errors.length}, предупреждений ${warnings.length}`, '');

  const all = [...violations, ...allowed];
  const lib = all.filter(fromSloyka);
  const own = all.filter((v) => !fromSloyka(v));
  if (lib.length) L.push('## Что нужно от Sloyka', '', 'Чего не хватает в библиотеке: компонента или варианта нет, поэтому проекту пришлось обходить Sloyka. Исправить или добавить — задача разработчика библиотеки.', '', ...summary(lib), '');
  if (own.length) L.push('## Что исправить в проекте', '', 'Для этих мест в Sloyka уже есть замена — её указывает совет. Если замена не подходит, опишите разработчику Sloyka, чего в ней не хватает.', '', ...summary(own), '');

  if (violations.length) {
    L.push('## Нарушения', '', '| Где | Правило | Что не так и как исправить |', '| --- | --- | --- |');
    for (const v of violations) L.push(`| ${where(v)} | \`${v.rule}\` | ${cell(v.message)} |`);
    L.push('');
  }
  if (allowed.length) {
    L.push('## Исключения (sloyka.allow.json)', '', 'Эти места проверка пропускает, но они собраны в обход Sloyka. Каждое — запрос на компонент или вариант.', '');
    L.push('| Где | Правило | Причина в проекте | Совет проверки |', '| --- | --- | --- | --- |');
    for (const a of allowed) L.push(`| ${where(a)} | \`${a.rule}\` | ${cell(a.reason)} | ${cell(a.message)} |`);
    L.push('');
  }
  if (errors.length) {
    L.push('## Ошибки разбора', '', 'Эти файлы проверка не смогла прочитать — их содержимое не проверено:', '');
    for (const e of errors) L.push(`- ${e}`);
    L.push('');
  }
  if (warnings.length) {
    L.push('## Предупреждения', '');
    for (const w of warnings) L.push(`- ${w}`);
    L.push('');
  }
  L.push('## Как проверить исправление', '');
  L.push('После выхода версии Sloyka с исправлением обновите пакет, замените обходные места компонентами, удалите исключения из `sloyka.allow.json` и запустите `npx sloyka-check .` — должно быть **0 нарушений и 0 исключений**. Тогда этот файл удалится сам.', '');
  return L.join('\n');
}

/** Есть ли что сообщать разработчику. */
export const hasFindings = (r) => r.violations.length + r.allowed.length + r.errors.length + r.warnings.length > 0;

/** Пишет отчёт или удаляет свой прежний, если сообщать нечего. Возвращает путь записанного отчёта или null. */
export function writeReport(file, result, root) {
  if (!hasFindings(result)) {
    if (existsSync(file) && readFileSync(file, 'utf8').startsWith(REPORT_MARK)) unlinkSync(file);
    return null;
  }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, buildReport(result, projectInfo(root)));
  return file;
}
