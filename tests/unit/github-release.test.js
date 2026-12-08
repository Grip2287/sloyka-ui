import { describe, it, expect } from 'vitest';
import { changelogSection } from '../../scripts/github-release.js';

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
