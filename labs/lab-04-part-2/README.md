# Практична робота 4 (Частина 2), Варіант 2: API управління проєктами

## Що реалізовано

- REST API для project management:
  1. `POST /projects`
  2. `POST /projects/:id/members`
  3. `GET /projects/:id/members`
  4. `POST /projects/:id/tasks`
  5. `PATCH /tasks/:id`
  6. `GET /projects/:id/stats`
- Тестова БД: `SQLite in-memory`.
- Інтеграційне тестування через `supertest` без підняття сервера.
- TDD-функція: `calculateProjectProgress(projectId)`.
- CI workflow: `.github/workflows/test.yml`.

## Структура

```text
lab-04-part-2/
├── src/
│   ├── app.js
│   ├── db.js
│   └── progress.js
├── tests/
│   ├── integration.test.js
│   └── progress.tdd.test.js
├── .github/
│   └── workflows/
│       └── test.yml
├── ai-session.md
├── jest.config.cjs
├── package.json
├── tdd-journal.md
└── README.md
```

## Запуск

```bash
cd labs/lab-04-part-2
npm install
npm test
```

## Результат

- Інтеграційних тестів: 16
- TDD тестів: 3
- Загалом: 19 тестів
