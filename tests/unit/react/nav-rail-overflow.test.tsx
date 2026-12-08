import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = (f: string) => readFileSync(join(process.cwd(), f), 'utf8').replace(/\s+/g, ' ');
const tablet = (s: string) => s.slice(s.indexOf('@media (min-width: 768px) and (max-width: 1199px)'), s.indexOf('@media (max-width: 767px)'));
/** Тело первого правила, селектор которого начинается с head. */
const body = (s: string, head: string) => {
  const at = s.indexOf(head);
  if (at < 0) return '';
  const open = s.indexOf('{', at);
  return s.slice(open + 1, s.indexOf('}', open));
};

describe('рейл (планшет): текст в меню не выходит за край', () => {
  for (const [file, scope, pick] of [
    ['components/nav/nav.css', '.sl-nav--rail', (s: string) => s],
    ['components/shell/shell.css', '.sl-shell__nav', tablet],
  ] as const) {
    it(`${file}: подпись пункта в одну строку с многоточием`, () => {
      const rule = body(pick(css(file)), `${scope} .sl-nav__label {`);
      expect(rule).toContain('white-space: nowrap');
      expect(rule).toContain('text-overflow: ellipsis');
      expect(rule).not.toContain('overflow-wrap: anywhere');
    });
    it(`${file}: любой другой компонент внутри меню не шире меню и обрезает текст`, () => {
      const rule = body(pick(css(file)), `${scope} *:not(`);
      expect(rule).toContain('max-width: 100%');
      expect(rule).toContain('text-overflow: ellipsis');
      expect(rule).toContain('white-space: nowrap');
    });
  }
  it('shell.css: заголовок группы Nav.Group на планшете тоже в виде рейла', () => {
    expect(tablet(css('components/shell/shell.css'))).toContain('.sl-shell__nav .sl-nav__head');
  });
});
