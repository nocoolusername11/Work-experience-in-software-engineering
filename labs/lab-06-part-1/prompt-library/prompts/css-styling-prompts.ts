import { PromptTemplate } from './prompt-types.js';

export const cssPrompts: PromptTemplate[] = [
  {
    id: 'css-animation',
    category: 'css-styling',
    title: 'CSS-анімація під заданий ефект',
    techniques: ['zero-shot', 'role-based'],
    goal: 'Створити легку та доступну анімацію без перевантаження UI.',
    template:
      'Ти CSS Architect. Побудуй анімацію для ефекту [EffectDescription] на елементі [Selector]. Врахуй prefers-reduced-motion, продуктивність і плавність. Дай CSS та коротке пояснення.',
    expectedOutput: ['CSS keyframes', 'Класи стилів', 'A11y-нотатки'],
  },
  {
    id: 'responsive-grid',
    category: 'css-styling',
    title: 'Responsive Grid layout (CSS Grid)',
    techniques: ['few-shot', 'zero-shot'],
    goal: 'Побудувати адаптивну сітку для різних брейкпоінтів.',
    template:
      'Згенеруй responsive layout для [PageSection] через CSS Grid. Приклади брейкпоінтів: [BreakpointsExample]. Потрібні desktop/tablet/mobile варіанти та семантичні назви областей.',
    expectedOutput: ['CSS Grid-шаблон', 'HTML-приклад розмітки', 'Пояснення брейкпоінтів'],
  },
];
