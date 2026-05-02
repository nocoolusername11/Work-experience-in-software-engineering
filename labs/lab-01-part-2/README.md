# Практична робота 1 (Частина 2), Варіант 2: Рефакторинг API-клієнта

## Структура

```text
lab-01-part-2/
├── original/
│   └── apiClient.js
├── refactored/
│   └── apiClient.ts
├── tests/
│   └── apiClient.test.ts
├── ai-review.md
├── jest.config.cjs
├── package.json
├── tsconfig.json
└── README.md
```

## Що виконано

1. Зроблено AI code review legacy-реалізації (`ai-review.md`).
2. Проведено рефакторинг:
   - перехід на `async/await` + `fetch` API,
   - додано універсальну функцію `request`,
   - додано retry-механізм (до 3 спроб) з exponential backoff,
   - запроваджено типізовану помилку `ApiClientError`.
3. Додано TypeScript-типи для вхідних параметрів і результатів (`refactored/apiClient.ts`).
4. Підготовлено 8 тест-кейсів з mock fetch (`tests/apiClient.test.ts`).

## Запуск

```bash
cd labs/lab-01-part-2
npm install
npm test
```

## Сценарії, покриті тестами

1. Успішний `getData`.
2. Успішний `postData` + перевірка body/header.
3. 404 без retry.
4. Retry після мережевої помилки.
5. Retry при 503.
6. Помилка після вичерпання retry.
7. Відсутність retry при 400.
8. Помилка при невалідному JSON.

## Примітка

Рішення розраховане на Node.js 18+ (використовується вбудований `fetch`).
