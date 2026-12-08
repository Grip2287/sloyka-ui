// sloyka-check [папка] [--json] [--allow файл]. Код выхода: 0 чисто, 1 есть нарушения, 2 ошибка запуска.
// sloyka-check init [папка] — правило для ИИ-агентов в AGENTS.md и CLAUDE.md, проверка в "build".
import { resolve } from 'node:path';
import { checkProject, ALLOW_FILE_NAME } from './index.js';
import { initProject } from './init.js';

const HELP = `sloyka-check [папка] [--json] [--allow файл]
sloyka-check init [папка]

  папка         что проверять (по умолчанию текущая); пути в отчёте относительны ей
  --json        машиночитаемый вывод
  --allow файл  файл исключений (по умолчанию <папка>/${ALLOW_FILE_NAME})
  init          один раз после установки: правило «проверять всё sloyka-check» для ИИ-агентов
                в AGENTS.md и CLAUDE.md проекта и проверка в начале скрипта "build"
  -h, --help    эта справка

Код выхода: 0 нарушений нет, 1 есть нарушения, 2 ошибка запуска.`;

export function main(argv, io = {}) {
  const out = io.out || (s => console.log(s));
  const err = io.err || (s => console.error(s));
  if (argv[0] === 'init') {
    if (argv.length > 2) return err(`Лишний аргумент: ${argv[2]}\n${HELP}`), 2;
    try {
      const r = initProject(io.cwd || process.cwd(), { dir: argv[1] });
      for (const a of r.actions) out(a);
      for (const n of r.notes) err(n);
      out(`Готово. ИИ-агенты в этом проекте обязаны проверять работу: npx sloyka-check ${r.dir}`);
      return 0;
    } catch (e) {
      err(e.message);
      return 2;
    }
  }
  let dir;
  let json = false;
  let allowFile;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') json = true;
    else if (a === '--allow') {
      allowFile = argv[++i];
      if (!allowFile) return err('--allow требует путь к файлу'), 2;
    }
    else if (a === '-h' || a === '--help') return out(HELP), 0;
    else if (a.startsWith('-') || dir !== undefined) return err(`Неизвестный аргумент: ${a}\n${HELP}`), 2;
    else dir = a;
  }
  const cwd = io.cwd || process.cwd();

  let result;
  try {
    result = checkProject(resolve(cwd, dir ?? '.'), { allowFile: allowFile && resolve(cwd, allowFile) });
  } catch (e) {
    err(e.message);
    return 2;
  }

  const { violations, allowed, warnings, errors, files, allowFile: usedAllow } = result;
  const code = errors.length ? 2 : violations.length ? 1 : 0;
  if (json) {
    out(JSON.stringify({ violations, allowed, warnings, errors, files, allowFile: usedAllow }, null, 2));
    return code;
  }
  if (usedAllow) out(`Файл исключений: ${usedAllow}`);
  for (const e of errors) err(`Ошибка разбора: ${e}`);
  for (const w of warnings) err(`Предупреждение: ${w}`);
  for (const a of allowed) out(`Исключено (${ALLOW_FILE_NAME}): ${a.file}:${a.line} ${a.rule} (причина: ${a.reason})`);
  for (const v of violations) out(`${v.file}:${v.line} ${v.rule} → ${v.message}`);
  if (errors.length) out(`Не удалось разобрать файлов: ${errors.length}. Проверка не пройдена${violations.length ? `, нарушений: ${violations.length}` : ''}.`);
  else out(
    violations.length
      ? `Нарушений: ${violations.length}${allowed.length ? `, исключено: ${allowed.length}` : ''} (проверено файлов: ${files})`
      : `Sloyka check: нарушений нет${allowed.length ? `, исключено: ${allowed.length}` : ''} (проверено файлов: ${files})`,
  );
  return code;
}
