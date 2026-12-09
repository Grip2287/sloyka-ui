import { describe, it, expect } from 'vitest';
import { changelogSection, waitForNpm } from '../../scripts/github-release.js';

const CHANGELOG = `# sloyka

## 4.0.0

### Major Changes

- abc123: Компонент — в одной папке.

## 3.0.0

### Major Changes

- 19f281e: Шаблон «Админка магазина».
`;

describe('changelogSection — текст выпуска на GitHub', () => {
  it('берёт раздел нужной версии без заголовка', () => {
    expect(changelogSection(CHANGELOG, '4.0.0')).toBe('### Major Changes\n\n- abc123: Компонент — в одной папке.');
  });
  it('последний раздел — до конца файла', () => {
    expect(changelogSection(CHANGELOG, '3.0.0')).toBe('### Major Changes\n\n- 19f281e: Шаблон «Админка магазина».');
  });
  it('нет раздела — пустая строка', () => {
    expect(changelogSection(CHANGELOG, '9.9.9')).toBe('');
  });
  it('4.0.0 не путается с 4.0.0-beta и 14.0.0', () => {
    const text = '# sloyka\n\n## 14.0.0\n\nдругое\n\n## 4.0.0-beta\n\nбета\n\n## 4.0.0\n\nнужное\n';
    expect(changelogSection(text, '4.0.0')).toBe('нужное');
  });
});

describe('waitForNpm — npm показывает новую версию не сразу', () => {
  const run = (answers, attempts = 5) => {
    const calls = { check: 0, sleep: [] };
    const check = () => answers[calls.check++] ?? false;
    const sleep = async (ms) => { calls.sleep.push(ms); };
    return waitForNpm(check, { attempts, delayMs: 15000, sleep, log: () => {} }).then((ok) => ({ ok, calls }));
  };
  it('версия уже есть — сразу да, без ожидания', async () => {
    const { ok, calls } = await run([true]);
    expect(ok).toBe(true);
    expect(calls.sleep).toEqual([]);
  });
  it('версия появилась с третьей попытки — ждёт и находит', async () => {
    const { ok, calls } = await run([false, false, true]);
    expect(ok).toBe(true);
    expect(calls.check).toBe(3);
    expect(calls.sleep).toEqual([15000, 15000]);
  });
  it('версия так и не появилась — нет после всех попыток', async () => {
    const { ok, calls } = await run([], 4);
    expect(ok).toBe(false);
    expect(calls.check).toBe(4);
    expect(calls.sleep).toHaveLength(3);
  });
});
