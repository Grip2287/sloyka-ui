'use client';
import { createContext, useContext, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import type { SloykaMarked } from '../../src/core';
import { defineMeta, pick, cx, checkChildren } from '../../src/core';

export interface SwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  name?: string;
  disabled?: boolean;
  children?: ReactNode;
}

function SwitchImpl({ checked, defaultChecked, onChange, name, disabled, children }: SwitchProps) {
  checkChildren(SwitchImpl as unknown as SloykaMarked, children);
  return (
    <label className="sl-switch">
      <input type="checkbox" role="switch" name={name} checked={checked} defaultChecked={defaultChecked} disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)} />
      {children}
    </label>
  );
}
export const Switch = defineMeta(SwitchImpl, {
  n: '03', group: 'Переключатели', name: 'Switch', allowed: 'none',
  props: {
    checked: { type: 'boolean' }, defaultChecked: { type: 'boolean' }, onChange: { type: 'function' },
    name: { type: 'string' }, disabled: { type: 'boolean' },
  },
});

export interface CheckboxProps extends SwitchProps {
  /** Что получит сервер у отмеченного флажка (по умолчанию «on»). У снятого флажка поля в форме нет. */
  value?: string;
}

function CheckboxImpl({ checked, defaultChecked, onChange, name, value, disabled, children }: CheckboxProps) {
  checkChildren(CheckboxImpl as unknown as SloykaMarked, children);
  return (
    <label className="sl-check">
      <input type="checkbox" name={name} value={value} checked={checked} defaultChecked={defaultChecked} disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)} />
      {children}
    </label>
  );
}
export const Checkbox = defineMeta(CheckboxImpl, {
  n: '03', group: 'Переключатели', name: 'Checkbox', allowed: 'none',
  props: {
    checked: { type: 'boolean' }, defaultChecked: { type: 'boolean' }, onChange: { type: 'function' },
    name: { type: 'string' }, value: { type: 'string' }, disabled: { type: 'boolean' },
  },
});

interface GroupCtx {
  name: string;
  value: string | undefined;
  select: (v: string) => void;
}
const GroupContext = createContext<GroupCtx | null>(null);

export interface RadioProps {
  value: string;
  /** Вне RadioGroup: состояние самой кнопки. */
  checked?: boolean;
  defaultChecked?: boolean;
  /** Вне RadioGroup получает true при выборе; в группе значение приходит в onChange группы. */
  onChange?: (checked: boolean) => void;
  name?: string;
  disabled?: boolean;
  children?: ReactNode;
}

function RadioImpl({ value, checked, defaultChecked, onChange, name, disabled, children }: RadioProps) {
  checkChildren(RadioImpl as unknown as SloykaMarked, children);
  const group = useContext(GroupContext);
  const own = group
    ? { name: group.name, checked: group.value === value, onChange: () => { group.select(value); onChange?.(true); } }
    : { name, checked, defaultChecked, onChange: (e: { target: { checked: boolean } }) => onChange?.(e.target.checked) };
  return (
    <label className="sl-check">
      <input type="radio" value={value} disabled={disabled} {...own} />
      {children}
    </label>
  );
}
export const Radio = defineMeta(RadioImpl, {
  n: '03', group: 'Переключатели', name: 'Radio', allowed: 'none',
  props: {
    value: { type: 'string', required: true }, checked: { type: 'boolean' }, defaultChecked: { type: 'boolean' },
    onChange: { type: 'function' }, name: { type: 'string' }, disabled: { type: 'boolean' },
  },
});

const DIRS = ['column', 'row'] as const;

export interface RadioGroupProps {
  value?: string;
  defaultValue?: string;
  /** Получает значение выбранной кнопки. */
  onChange?: (value: string) => void;
  /** Общее имя кнопок; по умолчанию генерируется. */
  name?: string;
  direction?: (typeof DIRS)[number];
  /** Имя группы для скринридера. */
  'aria-label'?: string;
  children?: ReactNode;
}

function RadioGroupImpl({ value, defaultValue, onChange, name, direction, 'aria-label': label, children }: RadioGroupProps) {
  checkChildren(RadioGroupImpl as unknown as SloykaMarked, children);
  const d = pick('RadioGroup', 'direction', direction, DIRS, 'column');
  const generated = useId();
  const [inner, setInner] = useState(defaultValue);
  const ctx: GroupCtx = {
    name: name ?? generated,
    value: value ?? inner,
    select: (v) => { if (value === undefined) setInner(v); onChange?.(v); },
  };
  return (
    <GroupContext.Provider value={ctx}>
      <div className={cx('sl-radiogroup', d === 'row' && 'sl-radiogroup--row')} role="radiogroup" aria-label={label}>{children}</div>
    </GroupContext.Provider>
  );
}
export const RadioGroup = defineMeta(RadioGroupImpl, {
  n: '03', group: 'Переключатели', name: 'RadioGroup', allowed: ['Radio'],
  props: {
    value: { type: 'string' }, defaultValue: { type: 'string' }, onChange: { type: 'function' }, name: { type: 'string' },
    direction: { type: 'enum', options: DIRS, default: 'column' }, 'aria-label': { type: 'string' },
  },
});
