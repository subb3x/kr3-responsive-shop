# TableWorld — магазин настольных игр

Учебный сайт интернет-магазина настольных игр: frontend на React (Vite), backend на Go. Многостраничная HTML/CSS/JavaScript-версия из КР №3 лежит в ветке `main`.

Студент: _Усков Артём Денисович, ЭФБО-07-25_

Опубликованная версия (GitHub Pages): https://subb3x.github.io/kr3-responsive-shop/

## Запуск

Нужны Node.js 20+ и Go 1.26+. Два терминала:

```bash
# 1. сервер API (http://localhost:8080)
cd backend
go run .

# 2. сайт (http://localhost:5174)
npm install
npm run dev
```

Vite проксирует запросы `/api` на Go-сервер (`vite.config.js`). Без сервера сайт открывается, но вход, корзина, избранное и подсказки поиска не работают.

Другие команды: `npm run build` (сборка в `dist/`), `npm run preview`, `npm run lint`.

## Контрольная работа №5

Тема: перенос интерактивных функций сайта с чистого JavaScript на React.

На React переписаны 8 функций:

| № | Функция | Было (чистый JS) | Стало (React) |
|---|---|---|---|
| 1 | Каталог: фильтры и пагинация | `renderCatalog()`, HTML-строки, `innerHTML` | `CatalogView`, `Filters`, `Pagination`: `useState`, `useMemo`, списки с `key` |
| 2 | Страница игры | `products.find` по `?id=`, шаблонная строка | маршрут `/product/:id`, `useParams`, `usePageMeta`, окно заявки `OrderDialog` (`<dialog>` через `ref`) |
| 3 | Избранное | глобальный `Set`, `refreshFavoriteViews()`, делегирование кликов | `FavoritesContext` и `FavoriteButton`; счётчик, каталог и кабинет обновляются сами |
| 4 | Корзина | `cart.js`, ручная перерисовка таблицы | `CartContext`, страница `Cart`, строка `CartRow` с проверкой 1–99 и отправкой после паузы |
| 5 | Вход, регистрация, профиль | `account.js`, `hidden` у панелей | `AuthContext`, `Account` (`LoginPanel` / `ProfilePanel`) |
| 6 | Поиск с подсказками | `setTimeout` + `querySelector` | `SearchSuggest` + хук `useDebounce`, отмена устаревших запросов через `AbortController` |
| 7 | Форма заявки | чтение `FormData`, нативная валидация | управляемая форма `OrderForm` с проверкой полей и сообщениями об ошибках |
| 8 | Чат с консультантом | вставка HTML через `insertAdjacentHTML` | `ChatWidget`, история в `sessionStorage` (хук `useLocalStorage`), автопрокрутка через `useRef` |

Остались на чистом JavaScript (исходный код из КР №3):

- тёмная тема — `public/js/theme.js` (файл не изменён). Кнопку рисует React, а переключает тему скрипт. Чтобы скрипт нашёл кнопку в `DOMContentLoaded`, первая отрисовка React синхронная (`flushSync` в `src/main.jsx`);
- кнопка «Вверх» — `public/js/to-top.js` (код из `js/main.js`), разметка кнопки в `index.html`.

### Как устроено

- **Страницы.** HTML-страницы заменены маршрутами React Router: `/`, `/catalog` (`?category=`, `?favorites=1`), `/category/family`, `/product/:id`, `/order` (`?id=`), `/cart`, `/account`, `/about`, `/contacts`.
- **Общее состояние.** Пользователь, избранное и корзина лежат в контекстах и доступны через хуки `useAuth`, `useFavorites`, `useCart`. Избранное и корзина перезагружаются с сервера, когда меняется пользователь.
- **Безопасный вывод.** React экранирует всё, что выводится через `{...}`, поэтому `innerHTML` больше не используется.
- **Доступность.** Сохранено всё из КР №3. Добавлено: после перехода между страницами фокус переносится на `<main>`, ошибки форм связаны с полями через `aria-describedby`, после удаления игры из избранного фокус переходит на соседнюю карточку.
- **Публикация.** Перед публикацией сайт нужно собрать (`BASE_PATH=/kr3-responsive-shop/ npm run build`) и выложить папку `dist/`. На GitHub Pages нет Go-сервера, поэтому функции, которым нужен backend, там не работают.

## Структура проекта

```text
kr3-responsive-shop/
├── index.html              — точка входа Vite, кнопка «Вверх»
├── src/
│   ├── main.jsx            — запуск React: роутер и провайдеры
│   ├── App.jsx             — маршруты
│   ├── api.js              — запросы к backend
│   ├── utils.js            — формат цены, пути к картинкам
│   ├── data/               — products.js (массив товаров), categories.js, alt-тексты
│   ├── context/            — AuthContext, FavoritesContext, CartContext
│   ├── hooks/              — useDebounce, useLocalStorage, usePageMeta
│   ├── components/         — Layout, Header, Footer, ProductCard, CatalogView, Filters, SearchSuggest, ChatWidget, ...
│   ├── pages/              — Home, Catalog, Category, Product, Order, Cart, Account, About, Contacts, NotFound
│   └── styles/
│       ├── style.css       — основные стили (из КР №3)
│       ├── responsive.css  — медиазапросы (из КР №3)
│       └── react.css       — стили, добавленные в КР №5
├── public/
│   ├── js/theme.js         — тёмная тема (чистый JS)
│   ├── js/to-top.js        — кнопка «Вверх» (чистый JS)
│   ├── images/             — обложки игр, hero, иконки избранного
│   ├── favicon.svg, sitemap.xml, robots.txt
├── backend/                — сервер на Go + SQLite
│   ├── main.go             — HTTP-сервер: API (вход, профиль, корзина, избранное, поиск)
│   ├── db.go               — SQLite: схема и загрузка товаров из src/data/products.js
│   ├── calc.go             — расчёт корзины: суммы, скидка, форматирование цен
│   ├── search.go           — поиск для подсказок: опечатки и неправильная раскладка
│   ├── go.mod, go.sum      — зависимости
│   └── shop.db             — база (создаётся при запуске, в .gitignore)
├── package.json, vite.config.js, .oxlintrc.json
├── README.md
└── .gitignore
```

## Контрольная работа №3

Тема: «Адаптивная вёрстка и доступность многостраничного HTML/CSS-сайта».

## Адаптивные решения

- добавлен файл `css/responsive.css` (теперь `src/styles/responsive.css`), подключается после `style.css`;
- на всех страницах есть `meta viewport`;
- применён подход Mobile First, медиазапросы `min-width: 500px / 768px / 1024px / 1280px`;
- шапка закреплена (`position: sticky`) на всех ширинах;
- на телефоне в списке товаров 2 карточки в ряд, на desktop — 4 (Grid);
- навигация переносится на вторую строку шапки на мобильном (Grid + Flexbox);
- боковой фильтр каталога на мобильном стоит над товарами, с 768px — слева и закреплён;
- hero-блок использует `picture` с разными изображениями для мобильного и desktop, формат WebP;
- для изображений задано `max-width: 100%; height: auto`;
- форма заявки на мобильном в одну колонку, с 768px — в две;
- таблица характеристик и корзины находится в `.table-wrapper` с горизонтальной прокруткой.

Проверенные ширины: 360px, 430px, 768px, 1024px, 1440px.

## Практическая работа №13

Тема: «A11y-аудит и обеспечение доступности. Анализ проблем доступности».

Выполнено:

- проверена семантическая структура страниц (`header`, `nav`, `main`, `section`, `article`, `aside`, `footer`), на каждой странице один `h1`;
- добавлена ссылка пропуска к основному содержимому (`.skip-link` → `#main`);
- проверена навигация с клавиатуры, видимый фокус задан через `:focus-visible`;
- текущая страница в меню отмечена `aria-current="page"`;
- проверены изображения: у всех смысловых изображений подробные `alt` с описанием того, что изображено (для обложек игр — поле `alt` в `js/products.js`, теперь `src/data/products.js`), декоративные иконки сердечка внутри подписанных кнопок имеют `alt=""`;
- поля всех форм связаны с подписями через `label for` / `id`, обязательные поля отмечены звёздочкой и пояснением;
- кнопки закрытия модального окна и чата имеют `aria-label`, символ «×» скрыт через `aria-hidden="true"`;
- модальное окно заявки — элемент `dialog` с `aria-labelledby`;
- у таблицы характеристик есть `caption`, `thead` и `th scope`;
- ARIA-атрибут `aria-label` с обычного `div` перенесён на корректные элементы (`nav`, `role="group"`).

### SEO

- на каждой странице уникальные `title`, `meta description` и `meta keywords`;
- добавлены `meta robots`, `link rel="canonical"` и Open Graph-теги (`og:title`, `og:description`, `og:image` и др.);
- на странице игры описание (`meta description`) подставляется из данных товара;
- добавлен `sitemap.xml` (все страницы и все карточки игр);
- добавлен `robots.txt` (закрыты личный кабинет, корзина и папка `backend/`, указан sitemap).

## Практическая работа №15

Backend на Go с несколькими вычислительными функциями. Frontend на JavaScript отправляет запросы на сервер (`fetch`), данные хранятся в файле SQLite `backend/shop.db`.

### Запуск

Порядок запуска описан в разделе «Запуск» в начале файла. Начиная с КР №5 Go-сервер отдаёт только API (`http://localhost:8080/api/...`), а сайт открывает Vite. Файл `shop.db` создаётся автоматически, товары загружаются в базу из `src/data/products.js`.

### Вычислительные функции (`backend/calc.go`)

- `FormatPrice` — форматирование цены: `12990` → `12 990 ₽`;
- `CalculateItemSum` — стоимость строки корзины (цена × количество);
- `CalculateCartCount` — общее количество товаров;
- `CalculateCartTotal` — сумма корзины;
- `CalculateDiscountPercent` — скидка по сумме: от 5 000 ₽ — 5 %, от 10 000 ₽ — 10 %;
- `CalculateDiscount` — размер скидки в рублях;
- `CalculateFinalPrice` — итог после скидки;
- `PluralizeGoods` и `CreateCartSummary` — краткое описание корзины («3 товара на сумму 9 243 ₽.»).

### API

| Метод | Адрес | Назначение |
|---|---|---|
| POST | `/api/register` | регистрация (логин, пароль) |
| POST | `/api/login` | вход, возвращает токен |
| POST | `/api/logout` | выход |
| GET / PUT | `/api/profile` | профиль (имя, e-mail) |
| GET | `/api/cart` | корзина с расчётами |
| POST | `/api/cart` | добавить игру |
| PUT | `/api/cart/{id}` | изменить количество |
| DELETE | `/api/cart/{id}` | удалить игру |
| GET | `/api/favorites` | список id избранных игр |
| PUT | `/api/favorites/{id}` | добавить игру в избранное |
| DELETE | `/api/favorites/{id}` | убрать игру из избранного |
| GET | `/api/search?q=` | до 5 подсказок по названию (с опечатками и неправильной раскладкой) |

Пароли хранятся в виде хеша PBKDF2-SHA256 с солью.

### Принцип безопасного вывода данных

Для вывода пользовательских данных и данных, которые приходят с сервера (имя, логин, сообщения об ошибках, строки корзины), использовались `textContent` и `document.createElement()`, а не `innerHTML` (в React-версии то же самое обеспечивает экранирование в JSX). `innerHTML` воспринимает строку как HTML-разметку, поэтому вредоносный текст вида `<img src=x onerror=alert(1)>` выполнился бы как код; `textContent` выводит его как обычный текст.
