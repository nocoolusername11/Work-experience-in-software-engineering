export type PromptCategory =
  | 'react-components'
  | 'css-styling'
  | 'testing'
  | 'performance'
  | 'accessibility';

export type PromptTechnique = 'zero-shot' | 'few-shot' | 'cot' | 'role-based';

export interface PromptTemplate {
  id: string;
  category: PromptCategory;
  title: string;
  techniques: PromptTechnique[];
  goal: string;
  template: string;
  expectedOutput: string[];
}
