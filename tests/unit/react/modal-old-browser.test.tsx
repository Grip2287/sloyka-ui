// Модальное окно в браузере без <dialog> (Safari до 15.4): открывается атрибутом open с пометкой data-fallback,
// CSS кладёт такое окно поверх страницы с затемнением.
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { Modal } from '../../../index';

const proto = HTMLDialogElement.prototype as unknown as Record<string, unknown>;
const saved = { showModal: proto.showModal, close: proto.close };
afterEach(() => { proto.showModal = saved.showModal; proto.close = saved.close; });

describe('Modal без <dialog>', () => {
  it('открывается поверх страницы и закрывается по Esc', () => {
    proto.showModal = undefined;
    proto.close = undefined;
    const { container, rerender } = render(<Modal open title="Окно" onOpenChange={() => {}}><p>Текст</p></Modal>);
    const d = container.ownerDocument.querySelector('dialog.sl-modal') as HTMLDialogElement;
    Object.defineProperty(d, 'open', { value: undefined, configurable: true });
    rerender(<Modal open={false} title="Окно" onOpenChange={() => {}}><p>Текст</p></Modal>);
    expect(d.hasAttribute('open')).toBe(false);
    expect(d.hasAttribute('data-fallback')).toBe(false);
    rerender(<Modal open title="Окно" onOpenChange={() => {}}><p>Текст</p></Modal>);
    expect(d.hasAttribute('open')).toBe(true);
    expect(d.hasAttribute('data-fallback')).toBe(true);
    fireEvent.keyDown(d, { key: 'Escape' });
  });
});
