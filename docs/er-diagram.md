# Схема базы данных (ER)

Интернет-магазин · Prisma / PostgreSQL

## Диаграмма (Mermaid)

Скопируйте блок в [mermaid.live](https://mermaid.live) или вставьте в Markdown с поддержкой Mermaid (GitHub, VS Code).

```mermaid
erDiagram
    User ||--o{ CartItem : "имеет"
    User ||--o{ Order : "оформляет"
    Product ||--o{ CartItem : "в корзине"
    Product ||--o{ OrderItem : "в заказе"
    Category ||--o{ Product : "содержит"
    Order ||--|{ OrderItem : "состоит из"

    User {
        uuid id PK
        string email UK
        string password
        string name
        enum role "USER | ADMIN"
        datetime createdAt
        datetime updatedAt
    }

    Category {
        uuid id PK
        string name UK
        string description
        datetime createdAt
        datetime updatedAt
    }

    Product {
        uuid id PK
        string name
        string description
        decimal price
        int stock
        string imageUrl
        uuid categoryId FK
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    CartItem {
        uuid id PK
        uuid userId FK
        uuid productId FK
        int quantity
        datetime createdAt
        datetime updatedAt
    }

    Order {
        uuid id PK
        uuid userId FK
        enum status "PENDING|CONFIRMED|SHIPPED|DELIVERED|CANCELLED"
        decimal total
        string address
        string phone
        datetime createdAt
        datetime updatedAt
    }

    OrderItem {
        uuid id PK
        uuid orderId FK
        uuid productId FK
        int quantity
        decimal price
    }
```

## Связи текстом

| От | К | Тип | Пояснение |
|----|---|-----|-----------|
| User | CartItem | 1:N | Корзина пользователя |
| User | Order | 1:N | Заказы пользователя |
| Category | Product | 1:N | Товары категории (categoryId может быть NULL) |
| Product | CartItem | 1:N | Позиции корзины |
| Product | OrderItem | 1:N | Позиции заказов |
| Order | OrderItem | 1:N | Состав заказа |

Уникальность: `(userId, productId)` в `CartItem` — один товар в корзине один раз (меняется quantity).

## Enum

- **Role:** `USER`, `ADMIN`
- **OrderStatus:** `PENDING`, `CONFIRMED`, `SHIPPED`, `DELIVERED`, `CANCELLED`

## Файл схемы

Источник истины: `prisma/schema.prisma`.
