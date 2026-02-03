
export enum StudentLevel {
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced'
}

export enum VisualizationType {
  ARRAY = 'ARRAY',
  LINKED_LIST = 'LINKED_LIST',
  GRAPH = 'GRAPH'
}

export interface StoryboardScene {
  title: string;
  visual: string;
  duration: string;
  narration: string;
  metaphor: string;
  transition: string;
}

export interface InteractiveStep {
  description: string;
  type?: VisualizationType;
  arrayState?: number[];
  listState?: { value: number; id: string; nextId: string | null }[];
  highlightIndices?: string[];
  pointers?: { name: string; index: number; color?: string }[];
  activeLine?: number;
  hint?: string;
  metrics?: {
    comparisons: number;
    swaps: number;
    depth?: number;
  };
}

export interface ExplanationData {
  title: string;
  simpleExplanation: string; // ELI5 Mode
  technicalExplanation: string; // Deep Dive Mode
  analogy: string;
  keyInsight: string;
  pattern: string;
  walkthrough: string[];
  interactiveSteps: InteractiveStep[];
  code: string;
  pseudocode: string[];
  storyboard: StoryboardScene[];
  complexity: {
    time: string;
    space: string;
    timeScale: { x: number; y: number }[];
  };
  isCached?: boolean;
  timestamp?: number;
}

export interface ProblemInput {
  problem: string;
  level: StudentLevel;
  concepts: string;
}

export interface CurriculumPath {
  category: string;
  topics: { name: string; problem: string }[];
}
