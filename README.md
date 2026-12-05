# ЗЁРНО — интернет-магазин кофе

Учебный full-stack проект: витрина specialty-кофе, оформление заказа с записью в базу
данных и админ-панель для управления заказами и товарами.

- **Frontend:** React 19 + Vite + React Router (`client/`)
- **Backend:** Node.js + Express 5, REST API (`server/`)
- **База данных:** SQLite через встроенный модуль `node:sqlite` (файл создаётся автоматически)
- **Архитектура:** монолит — API и статика отдаются одним сервером
- **Товары:** только из БД, в коде фронтенда каталог не захардкожен

## Требования

- **Docker-вариант (рекомендуется):** Docker Desktop или Docker Engine с Compose v2.
- **Локальный вариант:** Node.js 22.5+ (проверено на Node 24) и npm.
- Свободный порт `4000` (или измените `APP_PORT` в `.env`).

## Структура проекта

```
HomeWork/
├─ client/                 # React-приложение (Vite)
│  ├─ public/products/     # SVG-изображения товаров
│  ├─ src/
│  │  ├─ components/       # Header, CartDrawer, CheckoutModal, модалки и т.д.
│  │  ├─ context/          # корзина, авторизация админа, тосты
│  │  ├─ pages/            # витрина, админ-панель, логин
│  │  ├─ api.js            # клиент REST API
│  │  └─ format.js         # форматирование цен/дат, статусы
│  └─ vite.config.js       # proxy /api → http://localhost:4000
├─ server/                 # Express API + SQLite
│  ├─ src/
│  │  ├─ routes/           # products, orders, admin
│  │  ├─ middleware/       # авторизация админа, обработка ошибок
│  │  ├─ lib/              # валидация, сериализаторы, константы
│  │  ├─ db.js             # схема БД + сидирование каталога
│  │  └─ app.js            # сборка приложения и раздача статики
│  ├─ data/store.db        # создаётся при первом запуске (в .gitignore)
│  └─ .env                 # локальные настройки (в .gitignore)
├─ Dockerfile              # многоступенчатая сборка образа
├─ docker-compose.yml      # запуск приложения одной командой
├─ .env.example            # переменные для Docker Compose
└─ package.json            # общие скрипты запуска
```

## Запуск через Docker (рекомендуется)

Нужен только установленный Docker — Node.js и локальные `node_modules` не требуются.

```powershell
docker compose up --build
```

- Витрина: <http://localhost:4000>
- Админ-панель: <http://localhost:4000/admin>
- Пароль по умолчанию: `zerno-admin-2026`

По желанию скопируйте `.env.example` в `.env`, чтобы поменять порт, пароль и секрет:

```powershell
Copy-Item .env.example .env
```

Полезные команды:

| Команда | Что делает |
| --- | --- |
| `docker compose up --build` | Собрать образ и запустить приложение |
| `docker compose up -d --build` | То же в фоне |
| `docker compose logs -f app` | Смотреть логи |
| `docker compose down` | Остановить контейнер |
| `docker compose down -v` | Остановить и удалить базу (том `zerno-data`) |

SQLite-файл хранится в именованном томе `zerno-data`, поэтому заказы и товары
переживают перезапуск контейнера. Порт на хосте задаётся переменной `APP_PORT`.

> В репозиторий не попадают `node_modules`, `client/dist`, `server/data` и `.env` —
> Docker сам устанавливает зависимости и собирает фронтенд внутри образа.

## Локальный запуск без Docker

Требуется **Node.js 22.5+** (используется встроенный `node:sqlite`). Проверено на Node 24.

### 1. Настройки сервера

Скопируйте пример окружения и при необходимости измените значения:

```powershell
Copy-Item server\.env.example server\.env
```

> В репозитории уже есть рабочая папка `server/`; если файла `server/.env` нет — создайте его
> из `server/.env.example`. Пароль администратора задаётся переменной `ADMIN_PASSWORD`.

### 2. Установка зависимостей

```powershell
npm.cmd run install:all
```

> На Windows в PowerShell команда `npm` может блокироваться политикой выполнения скриптов,
> поэтому используйте `npm.cmd`.

### 3. Запуск в режиме разработки

```powershell
npm.cmd run dev
```

Поднимутся два процесса:

- API: <http://localhost:4000>
- Витрина: <http://localhost:5173>
- Админ-панель: <http://localhost:5173/admin>

Vite проксирует запросы `/api` на порт `4000`, поэтому фронтенд и API работают как единое целое.

### 4. Продакшен-сборка

```powershell
npm.cmd run build   # собирает client/dist
npm.cmd start       # Express отдаёт API и собранную статику на http://localhost:4000
```

После сборки витрина и админка доступны прямо с порта API (`/` и `/admin`).

## Вход в админ-панель

- URL: `/admin` (в Docker — <http://localhost:4000/admin>, в dev — <http://localhost:5173/admin>)
- Пароль берётся из `ADMIN_PASSWORD` (`server/.env` локально или `.env` для Docker)
- Значение по умолчанию: `zerno-admin-2026`

Пароль не хранится во фронтенде. Сервер проверяет его и выдаёт HMAC-подписанный
bearer-токен со сроком жизни 12 часов.

## REST API

### Публичные эндпоинты

| Метод | Путь | Описание |
| --- | --- | --- |
| `GET` | `/api/health` | Проверка доступности API |
| `GET` | `/api/products` | Список товаров (необязательный `?category=`) |
| `GET` | `/api/products/:id` | Один товар |
| `POST` | `/api/orders` | Создать заказ из корзины |

Пример тела заказа:

```json
{
  "customerName": "Иван Тестов",
  "customerPhone": "+7 999 123-45-67",
  "customerEmail": "ivan@example.com",
  "deliveryMethod": "courier",
  "address": "Москва, ул. Тверская, 10",
  "paymentMethod": "card",
  "comment": "Помолоть под воронку",
  "items": [
    { "productId": 1, "quantity": 2 },
    { "productId": 2, "quantity": 1 }
  ]
}
```

Цены и итог считаются **на сервере** по актуальным данным из БД. Номер заказа
формируется как `ZR-<год>-<id>`.

### Админские эндпоинты

Требуют заголовок `Authorization: Bearer <token>` (кроме логина).

| Метод | Путь | Описание |
| --- | --- | --- |
| `POST` | `/api/admin/login` | Вход по паролю, выдаёт токен |
| `GET` | `/api/admin/me` | Проверка токена |
| `GET` | `/api/admin/orders` | Список заказов (`?status=`, `?search=`) |
| `GET` | `/api/admin/orders/:id` | Детали заказа с позициями |
| `PATCH` | `/api/admin/orders/:id/status` | Сменить статус |
| `DELETE` | `/api/admin/orders/:id` | Удалить заказ (тестовый) |
| `GET` | `/api/admin/products` | Список товаров |
| `POST` | `/api/admin/products` | Добавить товар |
| `DELETE` | `/api/admin/products/:id` | Удалить товар |

Статусы заказа: `new`, `confirmed`, `assembling`, `delivering`, `completed`, `cancelled`.

## Как проверить покупку

1. Откройте витрину и добавьте 2–3 товара в корзину.
2. Откройте корзину → «Оформить заказ».
3. Заполните имя, телефон, email, адрес (для курьера), выберите оплату.
4. Нажмите «Подтвердить заказ» — появится экран успеха с номером заказа.
5. Зайдите в `/admin`, введите пароль.
6. В разделе «Заказы» найдите новый заказ, откройте детали, смените статус,
   при необходимости удалите тестовый заказ.
7. В разделе «Товары» добавьте новый товар — он сразу появится в каталоге,
   затем удалите его.

## Особенности данных

- Каталог сидируется только в пустую БД (6 стартовых товаров), поэтому
  пользовательские изменения не перетираются при перезапуске.
- Позиции заказа хранят снимок названия, цены и картинки. Благодаря
  `order_items.product_id ON DELETE SET NULL` удаление товара из каталога
  не ломает историю заказов.
- Удаление заказа каскадно удаляет его позиции.
- Стоимость доставки в оформлении не начисляется (отображается «Бесплатно»)
  и не входит в сумму заказа.

## Полезные команды

| Команда | Что делает |
| --- | --- |
| `docker compose up --build` | Собрать и запустить всё в Docker |
| `docker compose down` | Остановить контейнер |
| `docker compose down -v` | Остановить и очистить базу |
| `npm.cmd run dev` | Запуск API и Vite одновременно (локально) |
| `npm.cmd run build` | Сборка фронтенда в `client/dist` |
| `npm.cmd start` | Запуск Express с раздачей собранной статики |
| `npm.cmd run dev --prefix server` | Только API с `--watch` |
| `npm.cmd run dev --prefix client` | Только Vite |

## Устранение неполадок

| Проблема | Решение |
| --- | --- |
| Порт 4000 занят | Измените `APP_PORT` в `.env` или остановите другой процесс |
| `docker compose` не найден | Установите Docker Desktop — Compose v2 входит в комплект |
| Нужно сбросить базу данных | `docker compose down -v`, затем `docker compose up --build` |
| `npm` блокируется в PowerShell | Используйте `npm.cmd ...` |
| Ошибка `node:sqlite` | Обновите Node.js до 22.5+ |
| После клонирования нет `node_modules` | Это нормально: `npm.cmd run install:all` или запуск через Docker |
| Изменили код, а Docker-образ старый | Пересоберите: `docker compose up --build` |

## Примечания для проверки

- Пароль администратора и секрет подписи токенов **не хранятся в коде** и не попадают
  в репозиторий: локально они лежат в `server/.env`, в Docker — в корневом `.env`.
- Файлы `.env`, `node_modules`, `client/dist` и `server/data` добавлены в `.gitignore`.
- Для чистого запуска достаточно Docker: зависимости и сборка фронтенда выполняются
  внутри образа.
