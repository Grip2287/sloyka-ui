'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { defineMeta, cx } from '../../src/core';
import { Icon } from '../icon/Icon';

/** Кнопка «Копировать»: на 1,5 с показывает «Скопировано». */
function CopyButton({ text, labelled }: { text: string; labelled?: boolean }) {
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); } catch { return; }
    setDone(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(false), 1500);
  };
  const label = done ? 'Скопировано' : 'Копировать';
  return (
    <button type="button" className={cx('sl-btn sl-btn--ghost sl-btn--sm sl-copy', !labelled && 'sl-btn--icon', done && 'is-done')}
      aria-label={labelled ? undefined : label} data-sl-copy="" onClick={copy}>
      <Icon name={done ? 'check' : 'copy'} />
      {labelled && <span>{label}</span>}
    </button>
  );
}

export interface CodeBlockProps {
  code: string;
  /** Имя файла или язык над кодом. */
  title?: string;
  /** Номера строк слева. */
  lineNumbers?: boolean;
}

export const CodeBlock = defineMeta(function CodeBlock({ code, title, lineNumbers = true }: CodeBlockProps) {
  const lines = code.replace(/\n$/, '').split('\n');
  return (
    <div className="sl-code">
      <div className="sl-code__head">
        <span className="sl-code__name">{title ?? 'Код'}</span>
        <CopyButton text={code} labelled />
      </div>
      <pre className={cx('sl-code__pre', lineNumbers && 'sl-code__pre--ln')}><code>{lines.map((l, i) => <span key={i} className="sl-code__line">{l}{'\n'}</span>)}</code></pre>
    </div>
  );
}, {
  n: '32', group: 'Код и секреты', name: 'CodeBlock', allowed: 'none',
  props: { code: { type: 'string', required: true }, title: { type: 'string' }, lineNumbers: { type: 'boolean', default: true } },
});

const MASK = '•'.repeat(24);

export interface SecretProps {
  label: string;
  /** Ключ, токен, пароль приложения. Скрыт точками, пока не нажать «Показать». */
  value: string;
}

export const Secret = defineMeta(function Secret({ label, value }: SecretProps) {
  const id = useId();
  const [shown, setShown] = useState(false);
  return (
    <div className="sl-field">
      <span className="sl-label" id={id}>{label}</span>
      <div className="sl-secret" role="group" aria-labelledby={id}>
        <code className="sl-secret__value" data-value={value}>{shown ? value : MASK}</code>
        <button type="button" className="sl-btn sl-btn--ghost sl-btn--sm sl-btn--icon" aria-label={shown ? 'Скрыть' : 'Показать'}
          data-sl-reveal="" onClick={() => setShown((s) => !s)}>
          <Icon name={shown ? 'eye-off' : 'eye'} />
        </button>
        <CopyButton text={value} />
      </div>
    </div>
  );
}, {
  n: '32', group: 'Код и секреты', name: 'Secret', allowed: 'none',
  props: { label: { type: 'string', required: true }, value: { type: 'string', required: true } },
});

export interface CommandProps {
  /** Команда для терминала в одну строку. */
  command: string;
}

export const Command = defineMeta(function Command({ command }: CommandProps) {
  return (
    <div className="sl-cmd">
      <code>{command}</code>
      <CopyButton text={command} />
    </div>
  );
}, {
  n: '32', group: 'Код и секреты', name: 'Command', allowed: 'none',
  props: { command: { type: 'string', required: true } },
});
