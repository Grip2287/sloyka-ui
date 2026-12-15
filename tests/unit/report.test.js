// Отчёт для разработчика Sloyka: если sloyka-check нашёл нарушения, исключения, ошибки разбора или предупреждения,
// он сам пишет sloyka-report.md — файл, который передают разработчику библиотеки, чтобы он исправил или добавил
// недостающий компонент. Когда всё чисто, прежний отчёт удаляется.
import { describe, it, expect } from 'vitest';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { main } from '../../src/check/cli.js';
import { buildReport, REPORT_FILE_NAME, REPORT_MARK } from '../../src/check/report.js';

const run = (argv, cwd) => {
  const out = [], err = [];
  const code = main(argv, { cwd, out: (s) => out.push(s), err: (s) => err.push(s) });
  return { code, out: out.join('\n'), err: err.join('\n') };
};
function project(files) {
  const d = mkdtempSync(join(tmpdir(), 'sloyka-report-'));
  writeFileSync(join(d, 'package.json'), JSON.stringify({ name: 'fakel-12', dependencies: { sloyka: '4.1.1' } }));
  for (const [f, text] of Object.entries(files)) {
    mkdirSync(join(d, f, '..'), { recursive: true });
    writeFileSync(join(d, f), text);
  }
  return d;
}

describe('отчёт для разработчика Sloyka (sloyka-report.md)', () => {
  it('нарушения → отчёт создаётся сам: проект, сводка «что нужно от Sloyka», файл:строка, правило, совет', () => {
    const d = project({ 'src/page.jsx': 'export const P = () => <section id="a"><marquee>1</marquee></section>;\n' });
    const r = run(['.'], d);
    expect(r.code).toBe(1);
    const file = join(d, REPORT_FILE_NAME);
    expect(existsSync(file)).toBe(true);
    expect(r.out).toContain(REPORT_FILE_NAME);
    const md = readFileSync(file, 'utf8');
    expect(md).toContain(REPORT_MARK);
    expect(md).toMatch(/^# Sloyka: отчёт для разработчика библиотеки/m);
    expect(md).toContain('fakel-12');
    // <marquee> заменить нечем — это запрос к библиотеке; для <section> есть Section — это правка в проекте
    const lib = md.split('## Что нужно от Sloyka')[1].split('## Что исправить в проекте')[0];
    const own = md.split('## Что исправить в проекте')[1].split('## Нарушения')[0];
    expect(lib).toMatch(/<marquee>/);
    expect(own).toMatch(/<section>/);
    expect(own).toMatch(/Section 15/);
    expect(md).toMatch(/src\/page\.jsx:1/);
    expect(md).toContain('no-native-elements');
    expect(md).toContain('0 нарушений и 0 исключений');
    rmSync(d, { recursive: true, force: true });
  });

  it('исключения из sloyka.allow.json попадают в отчёт с причиной, даже когда нарушений нет', () => {
    const d = project({
      'src/page.jsx': 'export const P = () => <section id="a">1</section>;\n',
      'sloyka.allow.json': JSON.stringify({ ignore: [{ path: 'src/page.jsx', rules: ['no-native-elements'], reason: 'нужен раздел с id для ссылки #a' }] }),
    });
    const r = run(['.'], d);
    expect(r.code).toBe(0);
    const md = readFileSync(join(d, REPORT_FILE_NAME), 'utf8');
    expect(md).toContain('## Исключения');
    expect(md.split('## Что нужно от Sloyka')[1]).toContain('нужен раздел с id для ссылки #a');
    expect(md).toContain('нужен раздел с id для ссылки #a');
    rmSync(d, { recursive: true, force: true });
  });

  it('чистый проект: отчёта нет, прежний отчёт sloyka-check удаляется, чужой файл не трогается', () => {
    const d = project({ 'src/ok.jsx': 'export const A = () => null;\n' });
    writeFileSync(join(d, REPORT_FILE_NAME), `${REPORT_MARK}\nстарый отчёт`);
    expect(run(['.'], d).code).toBe(0);
    expect(existsSync(join(d, REPORT_FILE_NAME))).toBe(false);
    writeFileSync(join(d, REPORT_FILE_NAME), 'мой файл');
    run(['.'], d);
    expect(readFileSync(join(d, REPORT_FILE_NAME), 'utf8')).toBe('мой файл');
    rmSync(d, { recursive: true, force: true });
  });

  it('--report путь и --no-report; --json не засоряет вывод, но отчёт пишет', () => {
    const d = project({ 'src/page.jsx': 'export const P = () => <button>x</button>;\n' });
    run(['.', '--report', 'out/для-разработчика.md'], d);
    expect(existsSync(join(d, 'out/для-разработчика.md'))).toBe(true);
    run(['.', '--no-report'], d);
    expect(existsSync(join(d, REPORT_FILE_NAME))).toBe(false);
    const j = run(['.', '--json'], d);
    expect(() => JSON.parse(j.out)).not.toThrow();
    expect(existsSync(join(d, REPORT_FILE_NAME))).toBe(true);
    rmSync(d, { recursive: true, force: true });
  });

  it('buildReport экранирует | в таблицах и перечисляет ошибки разбора и предупреждения', () => {
    const md = buildReport({
      violations: [{ file: 'a.jsx', line: 3, rule: 'no-invalid-prop-value', message: 'значение a|b не из списка' }],
      allowed: [], warnings: ['пропущен doc.mdx'], errors: ['b.jsx: Unexpected token'], files: 2,
    }, { project: 'x', sloyka: '4.2.0', date: '2026-12-15' });
    expect(md).toContain('a\\|b');
    expect(md).toContain('## Ошибки разбора');
    expect(md).toContain('b.jsx: Unexpected token');
    expect(md).toContain('## Предупреждения');
  });
});
