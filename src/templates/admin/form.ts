// Формы: значения, проверка и ошибки под полями (проп `error` у Field, Select и DatePicker).
import { useState } from 'react';

export type Rule = (value: unknown) => string | undefined;

const empty = (v: unknown) => v == null || v === '' || (typeof v === 'number' && Number.isNaN(v));

export const rules = {
  required: ((v) => (empty(v) ? 'Обязательное поле' : undefined)) as Rule,
  min: (n: number): Rule => (v) => (!empty(v) && Number(v) < n ? `Не меньше ${n}` : undefined),
  email: ((v) => (!empty(v) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v)) ? 'Неверный email' : undefined)) as Rule,
};

/** Первая ошибка каждого поля; пустой объект — форма в порядке. */
export function validate<T extends object>(values: T, schema: Partial<Record<keyof T, Rule[]>>) {
  const errors: Partial<Record<keyof T, string>> = {};
  for (const key of Object.keys(schema) as (keyof T)[]) {
    for (const rule of schema[key] ?? []) {
      const message = rule(values[key]);
      if (message) { errors[key] = message; break; }
    }
  }
  return errors;
}

/** Значения формы и ошибки. Ошибки появляются после первой попытки сохранить и обновляются при вводе. */
export function useForm<T extends object>(initial: T, schema: Partial<Record<keyof T, Rule[]>>) {
  const [values, setValues] = useState<T>(initial);
  const [tried, setTried] = useState(false);
  const errors = tried ? validate(values, schema) : {};
  return {
    values,
    errors: errors as Partial<Record<keyof T, string>>,
    set: <K extends keyof T>(key: K, value: T[K]) => setValues((v) => ({ ...v, [key]: value })),
    /** Проверить и, если всё верно, отдать значения. */
    submit: (onValid: (values: T) => void) => {
      setTried(true);
      if (Object.keys(validate(values, schema)).length === 0) onValid(values);
    },
    hasErrors: Object.keys(errors).length > 0,
  };
}
