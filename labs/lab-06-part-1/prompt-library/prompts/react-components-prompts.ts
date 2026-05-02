import { PromptTemplate } from './prompt-types.js';

export const reactPrompts: PromptTemplate[] = [
  {
    id: 'react-component-ts',
    category: 'react-components',
    title: 'Генерація React-компонента з TypeScript props',
    techniques: ['role-based', 'zero-shot'],
    goal: 'Швидко отримати production-ready компонент з типізацією.',
    template:
      'Ти Senior Frontend Engineer. Створи React-компонент [ComponentName] на TypeScript. Вимоги: [Requirements]. Props: [PropsSpec]. Додай короткі JSDoc-коментарі, обробку помилок та приклад використання.',
    expectedOutput: ['TSX-код компонента', 'Інтерфейс props', 'Приклад використання'],
  },
  {
    id: 'custom-fetch-hook',
    category: 'react-components',
    title: 'Custom hook для fetch з loading/error станом',
    techniques: ['zero-shot', 'cot'],
    goal: 'Отримати перевикористовуваний hook для API-запитів.',
    template:
      'Реалізуй hook [HookName] для запиту [EndpointPattern]. Поясни рішення кроками: 1) стан, 2) запит, 3) скасування, 4) помилки. Поверни TypeScript-код і приклад у компоненті [ComponentName].',
    expectedOutput: ['Код hook', 'Типи відповіді', 'Приклад інтеграції'],
  },
  {
    id: 'error-boundary',
    category: 'react-components',
    title: 'Error Boundary компонент',
    techniques: ['role-based', 'few-shot'],
    goal: 'Захистити UI від падіння дочірніх компонентів.',
    template:
      'Ти ментор для frontend-команди. На основі прикладу "class ErrorBoundary extends React.Component" створи сучасну реалізацію ErrorBoundary для [AppArea]. Додай fallback UI, логування [LoggingTarget] і тест-кейси.',
    expectedOutput: ['Компонент ErrorBoundary', 'Fallback UI', 'Список тестів'],
  },
  {
    id: 'class-to-functional',
    category: 'react-components',
    title: 'Конвертація class component у functional',
    techniques: ['few-shot', 'cot'],
    goal: 'Міграція старого коду на hooks.',
    template:
      'Перетвори class-компонент [LegacyComponent] у functional component. Спочатку коротко переліч ризики міграції, потім покажи фінальний код з useState/useEffect/useMemo там, де потрібно. Обмеження: [Constraints].',
    expectedOutput: ['План міграції', 'Оновлений TSX-код', 'Пояснення змін'],
  },
];
