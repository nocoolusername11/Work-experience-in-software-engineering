import { PromptTemplate } from './prompt-types.js';

export const testingPrompts: PromptTemplate[] = [
  {
    id: 'rtl-form-tests',
    category: 'testing',
    title: 'React Testing Library: тести для форми',
    techniques: ['role-based', 'few-shot'],
    goal: 'Побудувати надійні unit/integration тести форми.',
    template:
      'Ти QA Engineer у frontend-команді. Напиши RTL-тести для компонента [FormComponent]. Покрий сценарії: valid submit, validation error, disabled submit, server error. Додай мок [MockingStrategy].',
    expectedOutput: ['Файл тестів', 'Моки', 'Перелік покритих сценаріїв'],
  },
  {
    id: 'cypress-flow-tests',
    category: 'testing',
    title: 'Cypress E2E для критичного user-flow',
    techniques: ['zero-shot', 'cot'],
    goal: 'Швидко отримати E2E перевірки ключового сценарію.',
    template:
      'Створи Cypress-тест для потоку [UserFlow]. Опиши кроки коротко і поверни готовий код тесту з перевірками мережевих запитів та помилок. Вхідні дані: [InputData].',
    expectedOutput: ['E2E тест', 'Налаштування перехоплень', 'Критерії успішності'],
  },
];
