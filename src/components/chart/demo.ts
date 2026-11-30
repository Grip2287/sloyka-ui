// Данные примеров для историй Storybook и нативных примеров (src/native/samples.tsx).
export const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
export const NET = [
  { name: 'Входящий', values: [4.2, 5.1, 4.8, 6.3, 7.1, 5.2, 4.6] },
  { name: 'Исходящий', values: [1.8, 2.4, 2.1, 2.9, 3.4, 2.2, 1.9] },
];
export const HOURS = Array.from({ length: 25 }, (_, i) => `${String(i).padStart(2, '0')}:00`);
export const CPU = [22, 20, 18, 17, 16, 18, 24, 35, 48, 56, 61, 58, 64, 70, 86, 82, 66, 59, 52, 47, 40, 34, 28, 25, 23];
export const EVENTS = [212, 248, 231, 290, 264, 180, 152, 236, 270, 301, 255, 342, 198, 176];
export const DATES = EVENTS.map((_, i) => `${17 + i}.11`);
export const DEVICES = [
  { label: 'В сети', value: 128, tone: 'ok' as const },
  { label: 'Предупреждение', value: 9, tone: 'warn' as const },
  { label: 'Авария', value: 3, tone: 'crit' as const },
  { label: 'Не в сети', value: 12, tone: 'off' as const },
];
export const STORAGE = [
  { label: 'Видео', value: 4.1 },
  { label: 'Журналы', value: 1.2 },
  { label: 'Резервные копии', value: 0.5 },
];
