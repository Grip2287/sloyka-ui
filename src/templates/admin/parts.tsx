// Мелкие общие части страниц: статусы, постраничный вывод, кнопка «Удалить» с подтверждением.
import { createContext, useContext, useState, type ReactNode } from 'react';
import { Button, Confirm, Pagination, Status, Tag } from '../../../index';
import { orderStatus, type Tone } from './data';
import type { ListResult } from './list';

/** Статус заказа цветной точкой и словом. */
export const OrderStatus = ({ status }: { status: string }) => {
  const s = orderStatus(status);
  return <Status tone={s.tone}>{s.name}</Status>;
};

/** Остаток на складе: 0 — нет, меньше 10 — мало, иначе — в наличии. */
export const StockStatus = ({ stock }: { stock: number }) =>
  stock === 0 ? <Status tone="crit">Нет в наличии</Status>
    : stock < 10 ? <Status tone="warn">Мало · {stock} шт.</Status>
      : <Status tone="ok">{stock} шт.</Status>;

export const VipTag = ({ vip }: { vip: boolean }) => (vip ? <Tag tone="solid">VIP</Tag> : <Tag>Обычный</Tag>);

/** Пункты Select: «все» + справочник. */
export const options = (all: string, items: (string | { id: string; name: string; tone?: Tone })[]) => [
  { value: '', label: all },
  ...items.map((i) => (typeof i === 'string' ? { value: i, label: i } : { value: i.id, label: i.name })),
];

/** Постраничный вывод под таблицей: «Показано 1–10 из 80», выбор «по 10 / 20 / 50». */
export function ListPager<T>({ result, perPage, onPage, onPerPage }: {
  result: ListResult<T>; perPage: number; onPage: (p: number) => void; onPerPage: (n: number) => void;
}) {
  if (result.total === 0) return null;
  return (
    <Pagination page={result.page} pages={result.pages} total={result.total} pageSize={perPage}
      pageSizes={[10, 20, 50]} onChange={onPage} onPageSizeChange={onPerPage} />
  );
}

/** HTML-версия шаблона: окна рисуются сразу (закрытыми), открывает их modal.js. В React не нужен. */
export const StaticRender = createContext(false);

/** Кнопка «Удалить» и окно подтверждения. requireText — что нужно ввести, чтобы кнопка включилась. */
export function DeleteButton({ title, requireText, onConfirm, children }: {
  title: string; requireText?: string; onConfirm: () => void; children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const html = useContext(StaticRender);
  return (
    <>
      <Button type="button" variant="danger" icon="trash" onClick={() => setOpen(true)}>Удалить</Button>
      <Confirm title={title} {...(html ? { defaultOpen: true } : { open, onOpenChange: setOpen })}
        confirmLabel="Удалить" requireText={requireText} onConfirm={onConfirm}>
        {children}
      </Confirm>
    </>
  );
}
