'use client';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type SyntheticEvent } from 'react';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Общее поведение модальных окон (Modal, Confirm) на <dialog>: открытие поверх страницы, фокус внутрь и обратно,
 * Tab по кругу, Esc и щелчок по затемнению — запрос закрыть через onOpenChange.
 */
export function useDialog(open: boolean | undefined, defaultOpen: boolean | undefined, onOpenChange: ((open: boolean) => void) | undefined) {
  const [inner, setInner] = useState(Boolean(defaultOpen));
  const isOpen = open ?? inner;
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const downOnBackdrop = useRef(false);
  // Меняется, когда диалог закрылся сам: эффект сверяет DOM с isOpen.
  const [resync, setResync] = useState(0);
  const latest = useRef({ isOpen, onOpenChange, controlled: open !== undefined });
  latest.current = { isOpen, onOpenChange, controlled: open !== undefined };

  const request = useCallback((next: boolean) => {
    if (latest.current.controlled === false) setInner(next);
    latest.current.onOpenChange?.(next);
  }, []);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    // Safari до 15.4 не знает <dialog>: нет showModal, close и свойства open — смотрим на атрибут, открываем
    // атрибутом open с пометкой data-fallback (CSS кладёт такое окно поверх страницы с затемнением).
    const shown = d.hasAttribute('open');
    if (isOpen && !shown) {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      if (typeof d.showModal === 'function') d.showModal(); else { d.setAttribute('data-fallback', ''); d.setAttribute('open', ''); }
      // Фокус внутрь: первое поле тела, иначе первый фокусируемый элемент окна, иначе само окно.
      const target = d.querySelector<HTMLElement>('[autofocus]')
        ?? d.querySelector('.sl-modal__body')?.querySelector<HTMLElement>(FOCUSABLE)
        ?? d.querySelector('.sl-modal__foot')?.querySelector<HTMLElement>(FOCUSABLE)
        ?? d.querySelector<HTMLElement>(FOCUSABLE);
      if (target) target.focus();
      else { d.tabIndex = -1; d.focus(); }
    } else if (!isOpen && shown) {
      if (typeof d.close === 'function') d.close(); else { d.removeAttribute('open'); d.removeAttribute('data-fallback'); }
      const back = opener.current;
      opener.current = null;
      if (back?.isConnected) back.focus();
    }
  }, [isOpen, resync]);

  // Размонтирование открытого окна: вернуть фокус тому, кто его открыл.
  useEffect(() => () => {
    const back = opener.current;
    if (back?.isConnected) back.focus();
  }, []);

  const native = typeof HTMLDialogElement !== 'undefined' && typeof HTMLDialogElement.prototype.showModal === 'function';

  const dialogProps = {
    ref,
    onKeyDown: (e: KeyboardEvent<HTMLDialogElement>) => {
      // Esc нативный диалог ловит сам (событие cancel). Tab — нет: из последнего поля Chromium уводит фокус
      // в свою панель адреса, поэтому цикл по Tab держим сами и для нативного диалога.
      if (e.key === 'Escape' && !native) { e.preventDefault(); request(false); return; }
      if (e.key !== 'Tab') return;
      const items = [...e.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (items.length === 0) return;
      const first = items[0]!;
      const last = items[items.length - 1]!;
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    },
    // Закрываем по фону, только если нажатие и началось, и закончилось на фоне:
    // иначе выделение текста в поле с отпусканием над фоном закрыло бы форму.
    onPointerDown: (e: PointerEvent<HTMLDialogElement>) => { downOnBackdrop.current = e.target === e.currentTarget; },
    onClick: (e: MouseEvent<HTMLDialogElement>) => {
      if (e.target === e.currentTarget && downOnBackdrop.current) request(false);
      downOnBackdrop.current = false;
    },
    // Esc в нативном диалоге: не закрываем сами, а спрашиваем владельца состояния.
    onCancel: (e: SyntheticEvent<HTMLDialogElement>) => { e.preventDefault(); if (latest.current.isOpen) request(false); },
    // Диалог закрыт снаружи (например, form method=dialog): синхронизируем состояние.
    onClose: (e: SyntheticEvent<HTMLDialogElement>) => { if (latest.current.isOpen && !e.currentTarget.open) { request(false); setResync((n) => n + 1); } },
  };

  return { isOpen, request, dialogProps };
}
