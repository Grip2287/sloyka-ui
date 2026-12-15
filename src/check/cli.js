// sloyka-check [папка] [--json] [--allow файл] [--report файл | --no-report]. Код выхода: 0 чисто, 1 есть нарушения, 2 ошибка запуска.
import { resolve } from 'node:path';
import { checkProject, ALLOW_FILE_NAME } from './index.js';
import { REPORT_FILE_NAME, writeReport } from './report.js';

const HELP = `sloyka-check [папка] [--json] [--allow файл] [--report файл | --no-report]

  папка         что проверять (по умолчанию текущая); пути в отчёте относительны ей
  --json        машиночитаемый вывод
  --allow файл  файл исключений (по умолчанию <папка>/${ALLOW_FILE_NAME})
  --report файл куда записать отчёт для разработчика Sloyka (по умолчанию <папка>/${REPORT_FILE_NAME})
  --no-report   не записывать отчёт
  -h, --help    эта справка

Если есть нарушения, исключения, ошибки разбора или предупреждения, отчёт для разработчика Sloyka
записывается сам: передайте файл разработчику библиотеки. Когда всё чисто, прежний отчёт удаляется.

Код выхода: 0 нарушений нет, 1 есть нарушения, 2 ошибка запуска.`;

export function main(argv, io = {}) {
  const out = io.out || (s => console.log(s));
  const err = io.err || (s => console.error(s));
  let dir;
  let json = false;
  let allowFile;
  let reportFile;
  let report = true;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') json = true;
    else if (a === '--allow') {
      allowFile = argv[++i];
      if (!allowFile) return err('--allow требует путь к файлу'), 2;
    }
    else if (a === '--report') {
      reportFile = argv[++i];
      if (!reportFile) return err('--report требует путь к файлу'), 2;
    }
    else if (a === '--no-report') report = false;
    else if (a === '-h' || a === '--help') return out(HELP), 0;
    else if (a.startsWith('-') || dir !== undefined) return err(`Неизвестный аргумент: ${a}\n${HELP}`), 2;
    else dir = a;
  }
  const cwd = io.cwd || process.cwd();

  const root = resolve(cwd, dir ?? '.');
  let result;
  try {
    result = checkProject(root, { allowFile: allowFile && resolve(cwd, allowFile) });
  } catch (e) {
    err(e.message);
    return 2;
  }
  let written = null;
  if (report) {
    try { written = writeReport(reportFile ? resolve(cwd, reportFile) : resolve(root, REPORT_FILE_NAME), result, root); }
    catch (e) { err(`Не удалось записать отчёт: ${e.message}`); }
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
  if (written) out(`Отчёт для разработчика Sloyka: ${written} — передайте этот файл разработчику библиотеки.`);
  return code;
}
