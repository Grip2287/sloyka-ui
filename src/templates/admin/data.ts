// Шаблон «Админка магазина»: демо-данные, справочники и форматирование.
// Замените генераторы ниже своими запросами к серверу — остальной шаблон от этого не меняется.

export type Tone = 'ok' | 'warn' | 'crit' | 'off' | 'hollow';
export type Id = number;

export interface Customer {
  id: Id;
  first_name: string;
  last_name: string;
  email: string;
  city: string;
  vip: boolean;
  /** 'ГГГГ-ММ-ДД' */
  registered_at: string;
}

export interface Product {
  id: Id;
  name: string;
  category: string;
  price: number;
  stock: number;
}

export type OrderStatusId = 'new' | 'paid' | 'shipped' | 'delivered' | 'cancelled';

export interface Order {
  id: Id;
  customer_id: Id;
  product_id: Id;
  quantity: number;
  total: number;
  status: OrderStatusId;
  /** 'ГГГГ-ММ-ДД' */
  date: string;
}

export interface AdminData {
  customers: Customer[];
  products: Product[];
  orders: Order[];
}

/** «Сегодня» демо-данных: от него считаются графики и значения по умолчанию в формах. */
export const TODAY = '2026-11-30';
export const YEAR = 2026;

// ---------- Справочники ----------

export const ORDER_STATUSES: { id: OrderStatusId; name: string; tone: Tone }[] = [
  { id: 'new', name: 'Новый', tone: 'hollow' },
  { id: 'paid', name: 'Оплачен', tone: 'ok' },
  { id: 'shipped', name: 'Отправлен', tone: 'warn' },
  { id: 'delivered', name: 'Доставлен', tone: 'ok' },
  { id: 'cancelled', name: 'Отменён', tone: 'crit' },
];
export const orderStatus = (id: string) =>
  ORDER_STATUSES.find((s) => s.id === id) ?? { id, name: id, tone: 'off' as Tone };

export const CITIES = ['Москва', 'Санкт-Петербург', 'Казань', 'Екатеринбург', 'Новосибирск', 'Сочи'];
export const CATEGORIES = ['Посуда', 'Текстиль', 'Свет', 'Декор'];

// ---------- Форматирование ----------

export const money = (n: number | null | undefined) => (n == null ? '—' : `${Number(n).toLocaleString('ru-RU')} ₽`);

export const date = (s: string | null | undefined) => {
  if (!s) return '—';
  const [y, m, d] = s.split('-');
  return `${d}.${m}.${y}`;
};

export const fullName = (c?: Pick<Customer, 'first_name' | 'last_name'>) => (c ? `${c.first_name} ${c.last_name}` : '—');

// ---------- Демо-данные ----------
// Генерируются из постоянного зерна: при каждой загрузке одни и те же.

const LAST = ['Иванов', 'Петров', 'Смирнов', 'Кузнецов', 'Попов', 'Соколов', 'Лебедев', 'Новиков', 'Морозов', 'Волков'];
const PRODUCTS: [string, string, number][] = [
  ['Кружка керамическая', 'Посуда', 590],
  ['Чайник стеклянный', 'Посуда', 1890],
  ['Плед шерстяной', 'Текстиль', 3490],
  ['Подушка декоративная', 'Текстиль', 1290],
  ['Лампа настольная', 'Свет', 2790],
  ['Гирлянда LED', 'Свет', 990],
  ['Свеча ароматическая', 'Декор', 750],
  ['Ваза бетонная', 'Декор', 2190],
  ['Рамка для фото', 'Декор', 450],
  ['Набор полотенец', 'Текстиль', 2490],
  ['Тарелка обеденная', 'Посуда', 690],
  ['Торшер напольный', 'Свет', 6990],
];
const STATUS_IDS = ORDER_STATUSES.map((s) => s.id);

const pad = (n: number) => String(n).padStart(2, '0');
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

export function createDemoData(): AdminData {
  let seed = 42;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const pick = <T,>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)];

  const customers: Customer[] = Array.from({ length: 30 }, (_, i) => {
    const female = rand() > 0.5;
    const first = female ? pick(['Анна', 'Мария', 'Елена', 'Ольга', 'Наталья']) : pick(['Иван', 'Дмитрий', 'Сергей', 'Алексей', 'Павел']);
    return {
      id: i + 1,
      first_name: first,
      last_name: pick(LAST) + (female ? 'а' : ''),
      email: `user${i + 1}@example.com`,
      city: pick(CITIES),
      vip: rand() > 0.8,
      registered_at: iso(2025, Math.floor(rand() * 12), 1 + Math.floor(rand() * 27)),
    };
  });

  const products: Product[] = PRODUCTS.map(([name, category, price], i) => ({
    id: i + 1, name, category, price, stock: Math.floor(rand() * 80),
  }));
  // Пара товаров на исходе — чтобы на «Обзоре» было предупреждение.
  products[4].stock = 3;
  products[11].stock = 0;

  const orders: Order[] = Array.from({ length: 80 }, (_, i) => {
    const product = pick(products);
    const quantity = 1 + Math.floor(rand() * 4);
    return {
      id: 1000 + i,
      customer_id: pick(customers).id,
      product_id: product.id,
      quantity,
      total: product.price * quantity,
      status: pick(STATUS_IDS),
      date: iso(YEAR, Math.floor(rand() * 11), 1 + Math.floor(rand() * 27)),
    };
  });

  return { customers, products, orders };
}
