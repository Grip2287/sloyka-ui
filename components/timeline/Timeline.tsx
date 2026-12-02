import type { ReactNode } from 'react';
import type { SloykaMarked } from '../../src/core';
import { defineMeta, pick, cx, checkChildren } from '../../src/core';
import { Icon, type IconName } from '../icon/Icon';

export interface TimelineProps {
  children?: ReactNode;
}

function TimelineImpl({ children }: TimelineProps) {
  checkChildren(TimelineImpl as unknown as SloykaMarked, children);
  return <ol className="sl-timeline">{children}</ol>;
}
const TimelineBase = defineMeta(TimelineImpl, {
  n: '34', group: 'Лента событий', name: 'Timeline', allowed: ['Timeline.Day', 'Timeline.Event'], props: {},
});

export interface TimelineDayProps {
  /** «Сегодня», «Вчера, 29 ноября». */
  children?: ReactNode;
}

function TimelineDayImpl({ children }: TimelineDayProps) {
  return <li className="sl-timeline__day">{children}</li>;
}
const TimelineDay = defineMeta(TimelineDayImpl, {
  n: '34', group: 'Лента событий', name: 'Timeline.Day', allowed: 'none', props: {},
});

const TONES = ['default', 'ok', 'warn', 'crit'] as const;
const TONE_ICON: Record<(typeof TONES)[number], IconName> = { default: 'info', ok: 'check', warn: 'alert', crit: 'alert' };

export interface TimelineEventProps {
  /** Что случилось; имя человека можно выделить <b>. */
  title: ReactNode;
  /** Время: «14:32». */
  time?: string;
  /** Точное время для машин: '2026-11-30T14:32'. */
  dateTime?: string;
  /** crit — авария, warn — предупреждение, ok — успех, default — действие или сведения. */
  tone?: (typeof TONES)[number];
  /** Иконка в кружке; по умолчанию — по тону. */
  icon?: IconName;
  /** Подробности: текст, теги. */
  children?: ReactNode;
}

function TimelineEventImpl({ title, time, dateTime, tone, icon, children }: TimelineEventProps) {
  const t = pick('Timeline.Event', 'tone', tone, TONES, 'default');
  return (
    <li className={cx('sl-timeline__event', t !== 'default' && `sl-timeline__event--${t}`)}>
      <span className="sl-timeline__dot" aria-hidden="true"><Icon name={icon ?? TONE_ICON[t]} /></span>
      <span className="sl-timeline__title">{title}</span>
      {time && <time className="sl-timeline__time" dateTime={dateTime}>{time}</time>}
      {children !== undefined && children !== null && children !== false && <div className="sl-timeline__text">{children}</div>}
    </li>
  );
}
const TimelineEvent = defineMeta(TimelineEventImpl, {
  n: '34', group: 'Лента событий', name: 'Timeline.Event', allowed: 'any',
  props: {
    title: { type: 'ReactNode', required: true }, time: { type: 'string' }, dateTime: { type: 'string' },
    tone: { type: 'enum', options: TONES, default: 'default' }, icon: { type: 'IconName' },
  },
});

export const Timeline = Object.assign(TimelineBase, { Day: TimelineDay, Event: TimelineEvent });
