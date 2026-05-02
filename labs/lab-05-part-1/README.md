# Практична робота 5 (Частина 1), Варіант 2: Event Booking API

## Реалізовано

- OpenAPI 3.0: `openapi/openapi.yaml`.
- Swagger UI: `/docs`.
- Перевірка вхідних даних через AJV.
- Коректні HTTP-коди статусу.
- Пагінація list-ендпоїнтів (`page`, `limit`, `total`, `totalPages`).
- Єдина структура помилок:

```json
{ "error": { "code": "NOT_FOUND", "message": "Resource not found" } }
```

## Ендпоїнти

- `GET /events`
- `POST /events`
- `GET /events/:id`
- `PUT /events/:id`
- `DELETE /events/:id`
- `POST /events/:id/tickets`
- `GET /events/:id/tickets`
- `GET /users/me/tickets`

## Демо токени

- Organizer: `organizer-token`
- Customer: `user-token`

Використання:

```bash
-H "Authorization: Bearer organizer-token"
```

## Структура

```text
lab-05-part-1/
├── openapi/
│   └── openapi.yaml
├── src/
│   ├── app.js
│   ├── auth.js
│   ├── server.js
│   ├── store.js
│   └── validation.js
├── ai-session.md
├── package.json
└── README.md
```

## Запуск

```bash
cd labs/lab-05-part-1
npm install
npm start
```

## Приклади

### Створити подію

```bash
curl -X POST http://localhost:3000/events \
  -H "Authorization: Bearer organizer-token" \
  -H "Content-Type: application/json" \
  -d '{
    "title":"Rock Night",
    "description":"Live show",
    "venue":{"address":"Main St 1","city":"Kyiv"},
    "startsAt":"2026-08-03T18:00:00Z",
    "endsAt":"2026-08-03T22:00:00Z",
    "category":"concert",
    "totalTickets":100,
    "price":799
  }'
```

### Купити квиток

```bash
curl -X POST http://localhost:3000/events/1/tickets \
  -H "Authorization: Bearer user-token"
```

### Мої квитки

```bash
curl "http://localhost:3000/users/me/tickets?page=1&limit=20" \
  -H "Authorization: Bearer user-token"
```
