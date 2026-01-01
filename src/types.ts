// Question Admin Types
export interface Question {
  id: number;
  text: string;
  code: string;
  language: string;
  options: AnswerOption[];
  explanation: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  curriculums: string[];
  topics: string[];
  status: 'complete' | 'warning' | 'editing';
}

export interface AnswerOption {
  id: number;
  text: string;
  isCorrect: boolean;
}

// Revision Content Admin Types
export type BlockType = 'title' | 'text' | 'section' | 'callout' | 'code';
export type CalloutType = 'definition' | 'tip' | 'warning' | 'example' | 'note' | 'review';

export interface ContentBlock {
  id: string;
  type: BlockType;
  content: string;
  title?: string;
  imageUrl?: string;
  calloutType?: CalloutType;
  language?: string;
  filename?: string;
}

export interface Metadata {
  examBoard: string;
  subject: string;
  level: string;
  topic: string;
  subtopic: string;
  subSubtopic?: string;
  contentType: string;
  difficulty: string;
  estimatedTime: number;
}

export interface RevisionContent {
  metadata: Metadata;
  blocks: ContentBlock[];
  lastSaved?: Date;
}
