# Бібліотека промптів для frontend розробки (Варіант 2)

Цей проєкт реалізує структуровану бібліотеку промптів для задач frontend-розробника.

## Відповідність вимогам

- Мінімум 10 промптів: **виконано (12)**
- Параметризовані шаблони: **виконано** (плейсхолдери у форматі `[ParamName]`)
- Тестування кожного промпту: **виконано** (`prompts/examples/`)
- Мінімум 3 техніки: **виконано** (Zero-shot, Few-shot, CoT, Role-based)
- Верифікація результатів: **виконано** (`evaluation/results.md`)
- Код як TypeScript модуль: **виконано** (`prompts/*.ts`)

## Структура

```text
prompt-library/
├─ prompts/
│  ├─ react-components-prompts.ts
│  ├─ css-styling-prompts.ts
│  ├─ testing-prompts.ts
│  ├─ performance-prompts.ts
│  ├─ accessibility-prompts.ts
│  ├─ prompt-types.ts
│  ├─ index.ts
│  └─ examples/
│     ├─ 01-request.md ... 12-request.md
│     └─ 01-response.md ... 12-response.md
├─ evaluation/
│  └─ results.md
├─ ai-session.md
├─ package.json
├─ tsconfig.json
└─ README.md
```

## Як використовувати модуль

1. Встановити залежності:

```bash
npm install
```

2. Перевірити типи:

```bash
npm run typecheck
```

3. Приклад використання в коді:

```ts
import { getPromptById, renderPrompt } from './prompts/index.js';

const prompt = getPromptById('react-component-ts');
if (!prompt) throw new Error('Prompt not found');

const finalPrompt = renderPrompt(prompt.template, {
  ComponentName: 'ProductCard',
  Requirements: 'Картка товару з кнопкою купівлі',
  PropsSpec: 'id:string,title:string,price:number,rating:number,onBuy:(id:string)=>void',
});

console.log(finalPrompt);
```

## Примітка

Уся документація в цій лабораторній оформлена українською мовою.
