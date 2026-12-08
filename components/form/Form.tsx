'use client';
import type { FormEvent, ReactNode } from 'react';
import type { SloykaMarked } from '../../src/core';
import { defineMeta, pick, checkChildren } from '../../src/core';

const METHODS = ['get', 'post'] as const;
const ENC_TYPES = ['application/x-www-form-urlencoded', 'multipart/form-data', 'text/plain'] as const;

export interface FormProps {
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  action?: string;
  method?: (typeof METHODS)[number];
  /** Кодирование при отправке на сервер: для файлов — 'multipart/form-data' (вместе с method="post"). */
  encType?: (typeof ENC_TYPES)[number];
  children?: ReactNode;
}

function FormImpl({ onSubmit, action, method, encType, children }: FormProps) {
  checkChildren(FormImpl as unknown as SloykaMarked, children);
  const m = pick('Form', 'method', method, METHODS, 'get');
  const enc = encType === undefined ? undefined : pick('Form', 'encType', encType, ENC_TYPES, undefined as never);
  const handle = (e: FormEvent<HTMLFormElement>) => {
    if (!action) e.preventDefault();
    onSubmit?.(e);
  };
  return (
    <form className="sl-form" action={action} method={action ? m : undefined} encType={action ? enc : undefined} onSubmit={handle}>
      {children}
    </form>
  );
}
export const Form = defineMeta(FormImpl, {
  n: '00', group: 'Основа', name: 'Form', allowed: 'any',
  props: {
    onSubmit: { type: 'function' }, action: { type: 'string' },
    method: { type: 'enum', options: METHODS, default: 'get' },
    encType: { type: 'enum', options: ENC_TYPES },
  },
});
