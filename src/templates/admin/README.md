# Шаблон «Админка магазина»

Готовая панель администрирования из компонентов Sloyka в двух вариантах: на React и на чистом HTML + CSS.
Разделы: вход, «Обзор» (цифры, графики, последние заказы), «Заказы», «Клиенты» (список и карточка), «Товары».
В списках есть поиск, фильтры, сортировка и страницы. В формах есть проверка с ошибками под полями и удаление с подтверждением.

## React

Файлы лежат в `node_modules/sloyka/templates/admin/react/`. Скопируйте папку в `src/` своего проекта на Vite + React:

```bash
cp -r node_modules/sloyka/templates/admin/react/* src/
```

`main.tsx` запускает приложение: `<AdminTemplate />` уже подключает тему и уведомления. Вход в демо — `admin` / `admin`.
Ни ra-core, ни библиотеки маршрутизации не нужны: адреса страниц идут после `#` (`#/orders/1004`).

| Файл | Что внутри |
|---|---|
| `AdminApp.tsx` | приложение: вход, выбор страницы по адресу, сохранение и удаление, уведомления |
| `AdminLayout.tsx` | каркас: верхняя панель, боковое меню, подвал |
| `LoginPage.tsx` | вход |
| `DashboardPage.tsx` | «Обзор» |
| `OrdersPage.tsx`, `OrderFormPage.tsx` | список заказов, правка и создание заказа |
| `CustomersPage.tsx`, `CustomerPage.tsx`, `CustomerFormPage.tsx` | список клиентов, карточка, правка и создание |
| `ProductsPage.tsx`, `ProductFormPage.tsx` | список товаров, правка и создание |
| `parts.tsx` | статусы, постраничный вывод, кнопка «Удалить» с подтверждением |
| `data.ts` | демо-данные, справочники, форматирование денег и дат |
| `list.ts` | поиск, фильтры, сортировка и страницы |
| `form.ts` | значения формы и проверка (`required`, `min`, `email`) |
| `routes.ts` | адреса страниц |

**Свой сервер.** Данные живут в `AdminApp.tsx` (`useState`). Загрузку замените запросом к серверу, а сохранение и удаление — запросами в функциях `save` и `remove`. Для списков на сервере отдайте ему параметры из `useListState` (`q`, фильтры, `sort`, `page`, `perPage`) вместо `queryList`.

**react-router или Next.js.** Замените адреса в `routes.ts` своими путями и передайте `linkAs` компонентам со ссылками (`Button`, `Link`, `Nav.Item`, `Breadcrumbs`).

## HTML + CSS

Страницы лежат в `node_modules/sloyka/native/templates/admin/`: `login.html`, `index.html` (обзор), `orders.html`, `order.html`, `order-new.html`, `customers.html`, `customer.html`, `customer-edit.html`, `customer-new.html`, `products.html`, `product.html`, `product-new.html`.
Они сгенерированы из React-шаблона, поэтому выглядят так же. Переходы между страницами работают ссылками.
Меню на телефоне, тема, календарь и окно «Удалить?» работают на скриптах Sloyka. Поиск, фильтры и сохранение — работа вашего сервера.
Скопировали страницы к себе — поправьте пути к `styles.css` и скриптам в `<head>` и в конце `<body>`.
