# AI Session Log

## Використані AI-інструменти

1. ChatGPT
2. Claude

## Сесія 1 (ChatGPT): дизайн docker-compose для media pipeline

**Промпт:**

```text
Потрібен docker-compose для media processing:
nginx + api + worker + postgres + minio + rabbitmq.
Додай healthcheck, depends_on condition, resource limits, окремі frontend/backend мережі.
```

**Що прийнято:**

- поділ на `frontend`/`backend`;
- healthcheck для критичних сервісів;
- `depends_on` з умовами готовності.

**Що відхилено:**

- занадто складний набір допоміжних контейнерів для міграцій.

## Сесія 2 (Claude): bucket init для MinIO

**Промпт:**

```text
Як автоматично створити bucket `media` у MinIO та зробити публічний read у compose?
```

**Що прийнято:**

- окремий одноразовий сервіс `minio-init` з `minio/mc`;
- команди `mc mb` та `mc anonymous set download`.

**Що відхилено:**

- запуск init-скрипту всередині основного контейнера MinIO (гірша ізоляція).

## Критичний аналіз

AI сильно прискорив оркестрацію compose, але фінальну конфігурацію довелось спростити й адаптувати під вимоги завдання (стабільні healthcheck, явні resource limits, dev override, client_max_body_size 100M).
