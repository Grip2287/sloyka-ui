---
"sloyka": major
---

**Шаблон «Админка магазина»** — готовая панель администрирования из компонентов Sloyka, без ra-core и библиотеки маршрутизации, в двух вариантах:

- **React** — `sloyka/templates/admin/react/`: страницы разбиты на компоненты (`AdminLayout`, `LoginPage`, `DashboardPage`, `OrdersPage`, `OrderFormPage`, `CustomersPage`, `CustomerPage`, `CustomerFormPage`, `ProductsPage`, `ProductFormPage`), плюс поиск, фильтры, сортировка и страницы (`list.ts`), проверка форм (`form.ts`) и адреса (`routes.ts`). `main.tsx` запускает `<AdminTemplate />`.
- **HTML + CSS** — `sloyka/native/templates/admin/`: 12 страниц, сгенерированных из React-шаблона, переходы ссылками; меню, тема, календарь и окно «Удалить?» работают на скриптах Sloyka.
- Storybook: «Шаблоны/Админка магазина» — приложение целиком (вход admin / admin) и каждая страница.

**Переименовано:** прежний пример каркаса в Storybook теперь «Каркас/Админка альтернативная (старая)».

**Исправлено:** `Field`, `Select`, `Textarea` в одной строке сетки с более высоким соседом (например, с подсказкой под полем) больше не растягиваются — поле прижато к верху.
