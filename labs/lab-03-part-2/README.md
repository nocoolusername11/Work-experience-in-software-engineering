# Практична робота 3 (Частина 2), Варіант 2: Help Desk RBAC

## Реалізовано

- RBAC з ролями: `admin`, `agent`, `supervisor`, `customer`.
- Middleware:
  - `authenticate` (JWT Bearer),
  - `authorize(permission)`,
  - перевірка доступу до конкретного тікета (IDOR-захист).
- Аудит неавторизованих спроб доступу.
- CRUD для тікетів + призначення агента + закриття тікетів.

## Матриця доступів (реалізована)

- Перегляд усіх тікетів: `admin`, `agent`, `supervisor`
- Перегляд власних тікетів: усі ролі (`customer` бачить лише свої)
- Створення тікета: усі ролі
- Призначення агента: `admin`, `supervisor`
- Закриття тікета:
  - `admin`, `supervisor` — будь-який
  - `agent` — тільки призначений
  - `customer` — тільки власний
- Перегляд статистики: `admin`, `supervisor`
- Видалення тікета: лише `admin`

## Структура

```text
lab-03-part-2/
├── src/
│   ├── middleware/
│   │   ├── authenticate.js
│   │   └── authorize.js
│   ├── app.js
│   ├── audit.js
│   ├── rbac.js
│   ├── server.js
│   ├── store.js
│   └── tokens.js
├── tests/
│   └── rbac.test.js
├── ai-session.md
├── jest.config.cjs
├── package.json
└── README.md
```

## Запуск

```bash
cd labs/lab-03-part-2
npm install
npm test
node src/server.js
```

## Отримати демо-токени

```bash
curl http://localhost:3002/auth/demo-tokens
```

## Тести

У проєкті є 12 тест-кейсів для middleware/RBAC/IDOR/audit (вимога: щонайменше 10).
