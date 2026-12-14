# Internet Shop API

REST API интернет-магазина для учебной практики **ПМ 4** (ТОО «Колледж Хекслет»).

Стек: **Node.js · Express · PostgreSQL · Prisma · JWT · bcrypt · Jest · Supertest · GitHub Actions**.

Клиент: статический HTML/CSS/JavaScript (каталог, карточка товара, регистрация/вход, корзина, заказы, админ).

---

## Возможности

- Регистрация и вход (JWT), роли `USER` / `ADMIN`
- Каталог товаров с фильтрами (категория, поиск, цена) и пагинацией
- Корзина, оформление заказа с атомарным списанием остатков
- Админ: CRUD товаров (с загрузкой изображений), категории, смена статуса заказа
- Безопасность: Helmet, CORS, rate limit (усиленный на auth), безопасный upload
- Health-check: `GET /api/health`
- Тесты: unit ≥ 10, integration ≥ 10 (коды 200/201/400/401/403/404)
- CI: GitHub Actions (install → prisma generate → migrate → tests)
- Конфиг только через env (`.env.example` в репозитории)

---

## Быстрый старт

### Требования

- Node.js 18+ (рекомендуется 20 LTS)
- PostgreSQL 14+

### Установка (быстрый скрипт)

```bash
# один раз: создать БД PostgreSQL
sudo -u postgres psql -c "CREATE USER shop WITH PASSWORD 'shop123' CREATEDB;"
sudo -u postgres psql -c "CREATE DATABASE internet_shop OWNER shop;"

cd internet-shop-api
bash scripts/setup-local.sh
npm run dev
```

Вручную: `npm install` → скопировать `.env.example` в `.env` → `npx prisma generate` → `npx prisma migrate deploy` → `node prisma/seed.js` → `npm run dev`.

API: `http://localhost:3000`  
Клиент: `cd client && npx serve -l 5500` → http://localhost:5500  

**Smoke-тесты** (сервер уже запущен):

```bash
bash scripts/smoke-test.sh
```

**Тестовые учётки после seed:**

| Роль  | Email             | Пароль   |
|-------|-------------------|----------|
| Admin | admin@shop.local  | admin123 |
| User  | user@shop.local   | user123  |

---

## API — таблица маршрутов

| Метод | Путь | Auth | Описание |
|-------|------|------|----------|
| GET | `/api/health` | — | Проверка состояния |
| POST | `/api/auth/register` | — | Регистрация |
| POST | `/api/auth/login` | — | Вход |
| GET | `/api/auth/me` | JWT | Текущий пользователь |
| GET | `/api/categories` | — | Список категорий |
| GET | `/api/categories/:id` | — | Категория |
| POST | `/api/categories` | Admin | Создать категорию |
| PUT | `/api/categories/:id` | Admin | Обновить |
| DELETE | `/api/categories/:id` | Admin | Удалить |
| GET | `/api/products` | — | Каталог (`?search&categoryId&minPrice&maxPrice&page&limit`) |
| GET | `/api/products/:id` | — | Карточка товара |
| POST | `/api/products` | Admin | Создать (multipart: `image`) |
| PUT | `/api/products/:id` | Admin | Обновить |
| DELETE | `/api/products/:id` | Admin | Soft-delete |
| GET | `/api/cart` | JWT | Корзина |
| POST | `/api/cart/items` | JWT | Добавить `{ productId, quantity }` |
| PUT | `/api/cart/items/:productId` | JWT | Изменить количество |
| DELETE | `/api/cart/items/:productId` | JWT | Удалить позицию |
| DELETE | `/api/cart` | JWT | Очистить |
| POST | `/api/orders` | JWT | Оформить `{ address, phone? }` |
| GET | `/api/orders/my` | JWT | Мои заказы |
| GET | `/api/orders/:id` | JWT | Заказ (свой или admin) |
| PATCH | `/api/orders/:id/status` | Admin | `{ status }` |

Авторизация: заголовок `Authorization: Bearer <token>`.

---

## Схема базы данных

```
User (id, email, password, name, role)
  │ 1
  ├── CartItem (userId, productId, quantity)
  └── Order (userId, status, total, address, phone)
        └── OrderItem (orderId, productId, quantity, price)

Category (id, name, description)
  └── Product (id, name, description, price, stock, imageUrl, categoryId, isActive)
```

ER-диаграмму можно сгенерировать:

```bash
npx prisma generate
# или prisma studio / dbml / любой ER-инструмент по schema.prisma
```

---

## Тесты

```bash
# Только unit (без БД)
npm run test:unit

# Integration (нужна БД + RUN_INTEGRATION=1)
DATABASE_URL=... RUN_INTEGRATION=1 npm run test:integration

# Все
npm test
```

---

## Документы для сдачи

| Документ | Файл |
|----------|------|
| Схема БД (ER, Mermaid) | [docs/er-diagram.md](docs/er-diagram.md) |
| Отчёт по практике | [docs/Отчёт_по_практике_ПМ4.docx](docs/Отчёт_по_практике_ПМ4.docx) |
| Коллекция Postman | [docs/postman_collection.json](docs/postman_collection.json) |

Импорт Postman: **Import** → файл `docs/postman_collection.json`.  
Переменная `baseUrl` = `http://localhost:3000/api`.

---

## Структура проекта

```
src/                 # backend
prisma/              # schema, migrations, seed
tests/               # unit + integration
client/              # фронтенд
scripts/             # setup-local.sh, smoke-test.sh
docs/                # ER, отчёт, Postman
.github/workflows/   # CI
```

---

## Лицензия

MIT
