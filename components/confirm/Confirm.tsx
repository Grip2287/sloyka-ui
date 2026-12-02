'use client';
import { useEffect, useId, useState, type ReactNode } from 'react';
import { defineMeta, pick, cx } from '../../src/core';
import { Icon } from '../icon/Icon';
import { useDialog } from '../modal/useDialog';

const TONES = ['crit', 'warn'] as const;

export interface ConfirmProps {
  /** Вопрос: «Удалить объект «КПП-1»?». */
  title: string;
  /** crit — удаление и необратимое (красная кнопка), warn — заметное, но обратимое. */
  tone?: (typeof TONES)[number];
  /** Текст главной кнопки: глагол действия («Удалить», «Перезагрузить»). */
  confirmLabel: string;
  cancelLabel?: string;
  /** Чтобы подтвердить, нужно ввести этот текст (название объекта). */
  requireText?: string;
  onConfirm: () => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Что именно случится: что удалится, можно ли отменить. */
  children?: ReactNode;
}

export const Confirm = defineMeta(function Confirm(p: ConfirmProps) {
  const tone = pick('Confirm', 'tone', p.tone, TONES, 'crit');
  const id = useId();
  const { isOpen, request, dialogProps } = useDialog(p.open, p.defaultOpen, p.onOpenChange);
  const [typed, setTyped] = useState('');
  useEffect(() => { if (!isOpen) setTyped(''); }, [isOpen]);
  const locked = p.requireText !== undefined && typed.trim() !== p.requireText;
  return (
    <dialog {...dialogProps} className="sl-modal sl-confirm" role="alertdialog" aria-labelledby={`${id}t`} aria-describedby={`${id}d`}>
      {isOpen && (
        <>
          <div className="sl-modal__body">
            <span className={cx('sl-confirm__icon', `sl-confirm__icon--${tone}`)}><Icon name={tone === 'crit' ? 'trash' : 'alert'} /></span>
            <div className="sl-confirm__main">
              <p className="sl-confirm__title" id={`${id}t`}>{p.title}</p>
              <div className="sl-confirm__text" id={`${id}d`}>{p.children}</div>
            </div>
            {p.requireText !== undefined && (
              <label className="sl-field sl-confirm__type">
                <span className="sl-label">Введите {p.requireText}, чтобы подтвердить</span>
                <input className="sl-input" autoComplete="off" spellCheck={false} value={typed} onChange={(e) => setTyped(e.target.value)} />
              </label>
            )}
          </div>
          <div className="sl-modal__foot">
            <button type="button" className="sl-btn sl-btn--ghost" onClick={() => request(false)}>{p.cancelLabel ?? 'Отменить'}</button>
            <button type="button" className={cx('sl-btn sl-btn--primary sl-confirm__ok', tone === 'crit' && 'sl-confirm__ok--crit')} disabled={locked}
              onClick={() => { p.onConfirm(); request(false); }}>{p.confirmLabel}</button>
          </div>
        </>
      )}
    </dialog>
  );
}, {
  n: '31', group: 'Окно подтверждения', name: 'Confirm', allowed: 'any',
  props: {
    title: { type: 'string', required: true }, tone: { type: 'enum', options: TONES, default: 'crit' }, confirmLabel: { type: 'string', required: true },
    cancelLabel: { type: 'string', default: 'Отменить' }, requireText: { type: 'string' }, onConfirm: { type: 'function', required: true },
    open: { type: 'boolean' }, defaultOpen: { type: 'boolean' }, onOpenChange: { type: 'function' },
  },
});
