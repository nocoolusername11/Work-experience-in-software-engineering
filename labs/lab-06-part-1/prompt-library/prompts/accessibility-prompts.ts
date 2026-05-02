import { PromptTemplate } from './prompt-types.js';

export const accessibilityPrompts: PromptTemplate[] = [
  {
    id: 'aria-review',
    category: 'accessibility',
    title: 'Accessibility review компонента (ARIA)',
    techniques: ['role-based', 'cot'],
    goal: 'Покращити доступність інтерфейсу за WCAG практиками.',
    template:
      'Ти accessibility auditor. Проведи рев’ю компонента [ComponentName] за ARIA. Потрібно: знайти порушення, запропонувати виправлення, показати фрагменти коду до/після.',
    expectedOutput: ['Перелік проблем A11y', 'Виправлений код', 'Пояснення по WCAG'],
  },
  {
    id: 'keyboard-navigation',
    category: 'accessibility',
    title: 'Keyboard navigation аудит',
    techniques: ['few-shot', 'zero-shot'],
    goal: 'Забезпечити повну навігацію інтерфейсу з клавіатури.',
    template:
      'Перевір UI [ScreenDescription] на keyboard accessibility. Сформуй чекліст перевірок tab order, focus visible, escape handling та поверни рекомендації для виправлення проблем.',
    expectedOutput: ['Чекліст перевірок', 'Критичні дефекти', 'Покрокові правки'],
  },
];
