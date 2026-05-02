import { accessibilityPrompts } from './accessibility-prompts.js';
import { cssPrompts } from './css-styling-prompts.js';
import { performancePrompts } from './performance-prompts.js';
import { reactPrompts } from './react-components-prompts.js';
import { testingPrompts } from './testing-prompts.js';
import { PromptCategory, PromptTemplate } from './prompt-types.js';

export const allPrompts: PromptTemplate[] = [
  ...reactPrompts,
  ...cssPrompts,
  ...testingPrompts,
  ...performancePrompts,
  ...accessibilityPrompts,
];

export function getPromptsByCategory(category: PromptCategory): PromptTemplate[] {
  return allPrompts.filter((prompt) => prompt.category === category);
}

export function getPromptById(id: string): PromptTemplate | undefined {
  return allPrompts.find((prompt) => prompt.id === id);
}

export function renderPrompt(template: string, params: Record<string, string>): string {
  return template.replace(/\[([^\]]+)\]/g, (_, key: string) => params[key] ?? `[${key}]`);
}

export function listUsedTechniques(): string[] {
  return [...new Set(allPrompts.flatMap((prompt) => prompt.techniques))].sort();
}
