# Практична робота 2 (Частина 1), Варіант 2: Сервіс скорочення URL

## Структура

```text
lab-02-part-1/
├── app/
│   └── main.py
├── Dockerfile
├── docker-compose.yml
├── requirements.txt
├── .dockerignore
├── .env.example
├── ai-session.md
└── README.md
```

## Реалізовані API endpoints

1. `POST /shorten` — приймає URL і повертає короткий код.
2. `GET /{short_code}` — виконує `301` редірект на вихідний URL.
3. `GET /stats/{short_code}` — повертає число переходів.
4. `GET /health` — endpoint для healthcheck.

## Відповідність технічним вимогам

- Multi-stage Dockerfile: `builder` + `production`.
- Non-root user: контейнер стартує від `app`.
- Healthcheck: присутній у Dockerfile та docker-compose.
- docker-compose: 2 сервіси (`app`, `redis`).
- `.env`-підхід: TTL і Redis-пароль задаються через ENV.
- `.dockerignore`: виключає `node_modules`, `dist`, `.git`, `*.log`, тести.

## Підготовка

```bash
cd labs/lab-02-part-1
copy .env.example .env
```

(Або створіть `.env` вручну за прикладом `.env.example`.)

## Збірка образу

```bash
docker build -t url-shortener:local .
```

## Запуск через docker compose

```bash
docker compose up --build
```

## Приклади запитів

### 1) Створити коротке посилання

```bash
curl -X POST http://localhost:8000/shorten \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com"}'
```

Приклад відповіді:

```json
{
  "short_code": "aB12cD",
  "url": "https://example.com/"
}
```

### 2) Отримати статистику

```bash
curl http://localhost:8000/stats/aB12cD
```

### 3) Перевірити health

```bash
curl http://localhost:8000/health
```

## Нотатки

- Короткий код: 6 символів, alphanumeric.
- TTL коротких URL налаштовується через `SHORT_URL_TTL_SECONDS`.
- Redis-пароль задається через `REDIS_PASSWORD`.
