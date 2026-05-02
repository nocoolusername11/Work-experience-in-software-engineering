import { PromptTemplate } from './prompt-types.js';

export const performancePrompts: PromptTemplate[] = [
  {
    id: 'rerender-optimization',
    category: 'performance',
    title: 'Оптимізація re-renders через useMemo/useCallback',
    techniques: ['cot', 'role-based'],
    goal: 'Зменшити зайві рендери складних компонентів.',
    template:
      'Ти Performance Engineer. Проаналізуй компонент [ComponentSnippet] і запропонуй оптимізацію re-renders. Поясни кроки оптимізації та поверни фінальний код з useMemo/useCallback лише там, де це виправдано.',
    expectedOutput: ['Пояснення причин re-render', 'Покращений код', 'Оцінка ефекту'],
  },
  {
    id: 'performance-code-review',
    category: 'performance',
    title: 'Code review на performance-проблеми',
    techniques: ['role-based', 'zero-shot'],
    goal: 'Виявити вузькі місця фронтенду до релізу.',
    template:
      'Виконай performance code review для [CodeBaseArea]. Формат відповіді: проблема, вплив, пріоритет, як виправити. Додай quick wins та довгострокові покращення.',
    expectedOutput: ['Список проблем з пріоритетом', 'Рекомендації', 'План впровадження'],
  },
];
