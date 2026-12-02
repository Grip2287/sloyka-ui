'use client';
import { useId, type ReactNode } from 'react';
import type { SloykaMarked } from '../../src/core';
import { defineMeta, pick, cx, checkChildren } from '../../src/core';
import { Button } from '../button/Button';
import { useDialog } from './useDialog';

const SIZES = ['sm', 'md', 'lg'] as const;

export interface ModalProps {
  title: string;
  /** Управляемое состояние: если задано, окно следует ему и просит закрыть через onOpenChange. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Низ окна: кнопки (Button, ButtonGroup). */
  footer?: ReactNode;
  size?: (typeof SIZES)[number];
  children?: ReactNode;
}

const FOOTER_CHECK = { __sloyka: { n: '21', group: 'Модальное окно', name: 'Modal', allowed: ['Button', 'ButtonGroup'], props: {} } } as SloykaMarked;

function ModalImpl({ title, open, defaultOpen, onOpenChange, footer, size, children }: ModalProps) {
  checkChildren(ModalImpl as unknown as SloykaMarked, children);
  checkChildren(FOOTER_CHECK, footer);
  const sz = pick('Modal', 'size', size, SIZES, 'md');
  const titleId = useId();
  const { isOpen, request, dialogProps } = useDialog(open, defaultOpen, onOpenChange);

  return (
    <dialog {...dialogProps} className={cx('sl-modal', sz !== 'md' && `sl-modal--${sz}`)} aria-labelledby={titleId}>
      {isOpen && (
        <>
          <div className="sl-modal__head">
            <span className="sl-modal__title" id={titleId}>{title}</span>
            <Button variant="ghost" size="sm" iconOnly icon="x" type="button" aria-label="Закрыть" onClick={() => request(false)} />
          </div>
          <div className="sl-modal__body">{children}</div>
          {footer && <div className="sl-modal__foot">{footer}</div>}
        </>
      )}
    </dialog>
  );
}
export const Modal = defineMeta(ModalImpl, {
  n: '21', group: 'Модальное окно', name: 'Modal', allowed: 'any',
  props: {
    title: { type: 'string', required: true }, open: { type: 'boolean' }, defaultOpen: { type: 'boolean' },
    onOpenChange: { type: 'function' }, footer: { type: 'ReactNode' }, size: { type: 'enum', options: SIZES, default: 'md' },
  },
});
