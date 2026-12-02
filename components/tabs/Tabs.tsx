'use client';
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { defineMeta, cx, pick } from '../../src/core';

const TONES = ['default', 'crit'] as const;

export interface TabItem {
  value: string;
  label: string;
  /** Число рядом с названием: сколько камер, событий. */
  count?: number | string;
  /** crit — число красным: в разделе есть проблемы. */
  tone?: (typeof TONES)[number];
  /** Содержимое раздела. */
  content?: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  /** Получает значение выбранной вкладки. */
  onChange?: (value: string) => void;
  /** Имя группы вкладок для скринридера. */
  'aria-label': string;
}

export const Tabs = defineMeta(function Tabs({ items, value, defaultValue, onChange, 'aria-label': label }: TabsProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultValue ?? items[0]?.value);
  const current = items.some((t) => t.value === (value ?? inner)) ? (value ?? inner) : items[0]?.value;
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const select = (v: string) => {
    if (value === undefined) setInner(v);
    onChange?.(v);
  };
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = items.length - 1;
    const to = ({ ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: last } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const n = (to + items.length) % items.length;
    refs.current[n]?.focus();
    select(items[n]!.value);
  };
  return (
    <div className="sl-tabs-box">
      <div className="sl-tabs" role="tablist" aria-label={label}>
        {items.map((t, i) => {
          const on = t.value === current;
          const tone = pick('Tabs', 'tone', t.tone, TONES, 'default');
          return (
            <button key={t.value} type="button" className="sl-tabs__tab" role="tab" value={t.value} id={`${id}t${i}`}
              aria-controls={`${id}p${i}`} aria-selected={on} tabIndex={on ? 0 : -1}
              ref={(el) => { refs.current[i] = el; }} onClick={() => select(t.value)} onKeyDown={(e) => onKey(e, i)}>
              {t.label}
              {t.count !== undefined && <span className={cx('sl-tabs__n', tone === 'crit' && 'sl-tabs__n--crit')}>{t.count}</span>}
            </button>
          );
        })}
      </div>
      {items.map((t, i) => (
        <div key={t.value} className="sl-tabs__panel" role="tabpanel" id={`${id}p${i}`} aria-labelledby={`${id}t${i}`}
          hidden={t.value !== current} tabIndex={0}>
          {t.content}
        </div>
      ))}
    </div>
  );
}, {
  n: '27', group: 'Вкладки', name: 'Tabs', allowed: 'none',
  props: {
    items: { type: '{ value: string; label: string; count?: number | string; tone?: "default" | "crit"; content?: ReactNode }[]', required: true },
    value: { type: 'string' }, defaultValue: { type: 'string' }, onChange: { type: 'function' }, 'aria-label': { type: 'string', required: true },
  },
});
