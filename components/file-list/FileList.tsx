'use client';
import type { ReactNode } from 'react';
import type { SloykaMarked } from '../../src/core';
import { defineMeta, pick, cx, checkChildren } from '../../src/core';
import { Icon } from '../icon/Icon';
import { Status } from '../status/Status';

export interface FileListProps {
  /** Сводка над списком: «4 файла · 186 МБ». */
  summary?: ReactNode;
  /** Кнопка справа в шапке (Button), например «Очистить готовые». */
  action?: ReactNode;
  children?: ReactNode;
}

function FileListImpl({ summary, action, children }: FileListProps) {
  checkChildren(FileListImpl as unknown as SloykaMarked, children);
  return (
    <div className="sl-files">
      {(summary || action) && <div className="sl-files__head"><span>{summary}</span>{action}</div>}
      <ul className="sl-files__list">{children}</ul>
    </div>
  );
}
const FileListBase = defineMeta(FileListImpl, {
  n: '33', group: 'Список файлов', name: 'FileList', allowed: ['FileList.Item'],
  props: { summary: { type: 'ReactNode' }, action: { type: 'ReactNode' } },
});

const STATUSES = ['queued', 'uploading', 'done', 'error'] as const;

export interface FileItemProps {
  name: string;
  /** Размер: «2,4 МБ». */
  size?: string;
  /** queued — в очереди, uploading — загружается, done — загружен, error — не загрузился. */
  status?: (typeof STATUSES)[number];
  /** Процент загрузки, 0–100 (uploading). */
  progress?: number;
  /** Пояснение: «осталось ~20 с». */
  note?: string;
  /** Почему не загрузился (error). */
  error?: string;
  onCancel?: () => void;
  onRetry?: () => void;
  onRemove?: () => void;
}

const ext = (name: string) => { const m = /\.([a-z0-9]{1,4})$/i.exec(name); return m ? m[1]!.toUpperCase() : ''; };

function FileItemImpl({ name, size, status, progress = 0, note, error, onCancel, onRetry, onRemove }: FileItemProps) {
  const s = pick('FileList.Item', 'status', status, STATUSES, 'queued');
  const pct = Math.round(Math.min(100, Math.max(0, progress)));
  const e = ext(name);
  return (
    <li className={cx('sl-file', s !== 'queued' && `sl-file--${s}`)}>
      <span className="sl-file__ic" aria-hidden="true">{e ? <span className="sl-file__ext">{e}</span> : <Icon name="file" />}</span>
      <div className="sl-file__body">
        <div className="sl-file__name">{name}</div>
        <div className="sl-file__meta">
          {s === 'error' ? <span>{error ?? 'Не загрузился'}</span> : <>
            {s === 'uploading' && <span>{pct}%</span>}
            {size && <span>{size}</span>}
            {s === 'queued' && <span>В очереди</span>}
            {s === 'done' && <Status tone="ok">Загружен</Status>}
            {note && <span>{note}</span>}
          </>}
        </div>
      </div>
      <div className="sl-file__acts">
        {s === 'uploading' && onCancel && <button type="button" className="sl-btn sl-btn--ghost sl-btn--sm" onClick={onCancel}>Отменить</button>}
        {s === 'error' && onRetry && <button type="button" className="sl-btn sl-btn--ghost sl-btn--sm" onClick={onRetry}>Повторить</button>}
        {onRemove && s !== 'uploading' && (
          <button type="button" className="sl-btn sl-btn--ghost sl-btn--sm sl-btn--icon" aria-label={`Удалить ${name}`} onClick={onRemove}><Icon name="x" /></button>
        )}
      </div>
      {s === 'uploading' && (
        <div className="sl-file__bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Загрузка ${name}`}>
          <i style={{ width: `${pct}%` }} />
        </div>
      )}
    </li>
  );
}
const FileItem = defineMeta(FileItemImpl, {
  n: '33', group: 'Список файлов', name: 'FileList.Item', allowed: 'none',
  props: {
    name: { type: 'string', required: true }, size: { type: 'string' }, status: { type: 'enum', options: STATUSES, default: 'queued' },
    progress: { type: 'number' }, note: { type: 'string' }, error: { type: 'string' },
    onCancel: { type: 'function' }, onRetry: { type: 'function' }, onRemove: { type: 'function' },
  },
});

export const FileList = Object.assign(FileListBase, { Item: FileItem });
