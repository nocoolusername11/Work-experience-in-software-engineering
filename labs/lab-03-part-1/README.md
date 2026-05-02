# Практична робота 3 (Частина 1), Варіант 2: Auth для task-трекера

## Реалізовано

- JWT auth-механізм (access 15 хв + refresh 7 днів).
- Хешування паролів через `bcryptjs` (`salt rounds = 10`).
- Rate limiting для логіну: до 5 спроб за 15 хвилин.
- Bearer middleware для захищених маршрутів.
- Валідація email і пароля (8+ символів, велика, мала, цифра).
- Ролі: `owner`, `member`, `viewer`.
- Реєстрація зі статусом `pending` та активацією через `/auth/verify?token=...`.
- Скидання пароля через `/auth/forgot-password` і `/auth/reset-password`.

## Обов'язкові ендпоїнти

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /auth/me`

## Додаткові ендпоїнти варіанту

- `GET /auth/verify?token=...`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`

## Структура

```text
lab-03-part-1/
├── src/
│   ├── middleware/
│   │   └── auth.js
│   ├── utils/
│   │   ├── tokens.js
│   │   └── validation.js
│   ├── app.js
│   └── server.js
├── .env.example
├── package.json
├── ai-session.md
└── README.md
```

## Запуск

```bash
cd labs/lab-03-part-1
npm install
node src/server.js
```

## Приклади

### Реєстрація

```bash
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"owner@example.com","password":"StrongPass1","role":"owner"}'
```

Після цього verify token виводиться у консоль сервера.

### Активація

```bash
curl "http://localhost:3001/auth/verify?token=YOUR_VERIFY_TOKEN"
```

### Логін

```bash
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"owner@example.com","password":"StrongPass1"}'
```

### Поточний користувач

```bash
curl http://localhost:3001/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```
