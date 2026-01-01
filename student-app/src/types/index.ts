export interface Metadata {
  examBoard: string;
  subject: string;
  level: string;
  topic: string;
  subtopic: string;
  contentType: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedTime: number;
}

export interface ContentBlock {
  id: string;
  type: 'title' | 'text' | 'section' | 'callout' | 'code';
  content: string;
  title?: string;
  imageUrl?: string;
  calloutType?: 'Key Definition' | 'Tip' | 'Warning';
  language?: string;
  filename?: string;
}

export interface RevisionContent {
  _id: string;
  metadata: Metadata;
  blocks: ContentBlock[];
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  id: string;
  question: string;
  answers: {
    id: string;
    text: string;
    isCorrect: boolean;
  }[];
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
}

export interface QuestionSet {
  _id: string;
  title: string;
  questions: Question[];
  createdAt: string;
  updatedAt: string;
}
