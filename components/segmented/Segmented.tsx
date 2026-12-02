'use client';
import { useRef, useState, type KeyboardEvent } from 'react';
import { defineMeta, cx } from '../../src/core';

export interface SegmentedOption {
  value: string;
  label: string;
}

export interface SegmentedProps {
  options: SegmentedOption[];
  value?: string;
  defaultValue?: string;
  /** Получает значение выбранного сегмента. */
  onChange?: (value: string) => void;
  /** На всю ширину контейнера. */
  block?: boolean;
  /** Имя группы для скринридера. */
  'aria-label'?: string;
}

export const Segmented = defineMeta(function Segmented({ options, value, defaultValue, onChange, block, 'aria-label': label }: SegmentedProps) {
  const [inner, setInner] = useState(defaultValue ?? options[0]?.value);
  const current = value ?? inner;
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const found = options.findIndex((o) => o.value === current);
  const active = found < 0 ? 0 : found;
  const select = (v: string) => {
    if (value === undefined) setInner(v);
    onChange?.(v);
  };
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const step = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key];
    if (!step) return;
    e.preventDefault();
    const n = (i + step + options.length) % options.length;
    refs.current[n]?.focus();
    select(options[n].value);
  };
  return (
    <div className={cx('sl-segmented', block && 'sl-segmented--block')} role="group" aria-label={label}>
      {options.map((o, i) => (
        <button key={o.value} type="button" value={o.value} ref={(el) => { refs.current[i] = el; }} aria-pressed={i === found}
          tabIndex={i === active ? 0 : -1} onClick={() => select(o.value)} onKeyDown={(e) => onKey(e, i)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}, {
  n: '03', group: 'Переключатели', name: 'Segmented', allowed: 'none',
  props: {
    options: { type: '{ value: string; label: string }[]', required: true }, value: { type: 'string' },
    defaultValue: { type: 'string' }, onChange: { type: 'function' }, block: { type: 'boolean' }, 'aria-label': { type: 'string' },
  },
});
