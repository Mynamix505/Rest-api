export type QuestionType = 'text' | 'single_choice' | 'multiple_choice';

export interface Question {
  id: string;
  text: string;
  type: QuestionType;
  options?: string[];
  required: boolean;
  correctAnswer?: string | string[];
}

export interface Survey {
  id: string;
  title: string;
  description: string;
  questions: Question[];
  createdAt: string;
}

export interface Answer {
  questionId: string;
  value: string | string[];
}

export interface SurveyResponse {
  id: string;
  surveyId: string;
  answers: Answer[];
  submittedAt: string;
}

export interface QuestionResult {
  questionId: string;
  questionText: string;
  type: QuestionType;
  answers?: string[];
  stats?: Record<string, number>;
  totalResponses?: number;
}

export interface SurveyResults {
  surveyTitle: string;
  totalResponses: number;
  results: QuestionResult[];
}
