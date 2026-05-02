# Практична робота 2 (Частина 2), Варіант 2: Media обробка сервіс

## Структура

```text
lab-02-part-2/
├── services/
│   └── api/
│       ├── app/
│       │   └── main.py
│       ├── worker.py
│       ├── requirements.txt
│       └── Dockerfile
├── nginx/
│   └── nginx.conf
├── db/
│   └── init.sql
├── docker-compose.yml
├── docker-compose.dev.yml
├── .env.example
├── ai-session.md
└── README.md
```

## Архітектура

`Nginx (80) -> API (3000) -> PostgreSQL + RabbitMQ`  
`Worker -> RabbitMQ + PostgreSQL`  
`MinIO -> S3-сумісне сховище (bucket media)`

## Реалізовані вимоги

- Мінімум 3 сервіси: фактично реалізовано 7 (`nginx`, `api`, `worker`, `postgres`, `minio`, `minio-init`, `rabbitmq`).
- Мережева ізоляція через `frontend` та `backend`.
- Named volumes: `postgres_data`, `minio_data`.
- Healthcheck + `depends_on: condition: service_healthy` для керування порядком запуску.
- Resource limits (`cpus`, `memory`) у `docker-compose.yml`.
- Окремий `docker-compose.dev.yml` для dev-портів і mount коду.
- RabbitMQ Management UI у dev доступний на порту `15672`.
- Nginx має `client_max_body_size 100M`.
- Worker налаштовано з `restart: on-failure:5`.
- MinIO bucket `media` налаштовано з public-read через `minio-init`.

## Запуск

```bash
cd labs/lab-02-part-2
copy .env.example .env
docker compose up --build
```

## Dev-режим

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

## Перевірка API

### Health

```bash
curl http://localhost:8080/health
```

### Створити metadata запис для медіа

```bash
curl -X POST http://localhost:8080/media \
  -H "Content-Type: application/json" \
  -d '{
    "file_name": "photo.jpg",
    "content_type": "image/jpeg",
    "size_bytes": 123456,
    "storage_path": "media/photo.jpg"
  }'
```

### Отримати metadata

```bash
curl http://localhost:8080/media/1
```

## Примітка

У цій лабораторній worker імітує обробку медіа: оновлює статус у БД на `processed`.
