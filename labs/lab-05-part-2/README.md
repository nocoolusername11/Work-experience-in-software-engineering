# Практична робота 5 (Частина 2), Варіант 2: Blog (Posts + Comments)

## Структура

```text
lab-05-part-2/
├── services/
│   ├── post-service/
│   │   ├── src/
│   │   │   ├── db.js
│   │   │   └── server.js
│   │   ├── Dockerfile
│   │   ├── openapi.yaml
│   │   └── package.json
│   └── comment-service/
│       ├── src/
│       │   ├── db.js
│       │   └── server.js
│       ├── Dockerfile
│       ├── openapi.yaml
│       └── package.json
├── gateway/
│   └── nginx.conf
├── docs/
│   └── ADR-001-sync-vs-async.md
├── docker-compose.yml
├── ai-session.md
└── README.md
```

## Mermaid System Diagram

```mermaid
flowchart LR
    client["Client"] --> gateway["Nginx Gateway :8080"]
    gateway --> post["Post Service :3001"]
    gateway --> comment["Comment Service :3002"]
    post --> postdb[("Post DB")]
    comment --> commentdb[("Comment DB")]
    post -->|"publish post.deleted"| redis[("Redis Pub/Sub")]
    redis -->|"subscribe post.deleted"| comment
    post -->|"HTTP sync: comment count"| comment
```

## Реалізовані вимоги

- Мінімум 2 мікросервіси: `post-service`, `comment-service`.
- Кожен сервіс використовує власну БД (окремі SQLite-сховища/volume).
- API Gateway реалізовано через Nginx.
- Міжсервісна взаємодія:
  - sync HTTP: `post -> comment` для `comment-count`;
  - async Redis Pub/Sub: подія `post.deleted`.
- Усі сервіси контейнеризовані в `docker-compose.yml`.
- Для кожного сервісу підготовлено окремий `openapi.yaml`.
- Health endpoints: `GET /health` у кожному сервісі.
- Додано ADR-документ і system diagram (Mermaid).

## Запуск

```bash
cd labs/lab-05-part-2
docker compose up --build
```

## Приклади запитів через Gateway

### Створити пост

```bash
curl -X POST http://localhost:8080/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title":"First post",
    "content":"Hello",
    "author":"u-1",
    "tags":["tech","news"]
  }'
```

### Створити коментар

```bash
curl -X POST http://localhost:8080/comments \
  -H "Content-Type: application/json" \
  -d '{
    "postId":1,
    "content":"Nice post",
    "authorId":"u-2"
  }'
```

### Отримати лічильник коментарів

```bash
curl http://localhost:8080/posts/1/comment-count
```

### Видалити пост (публікує подію `post.deleted`)

```bash
curl -X DELETE http://localhost:8080/posts/1
```
