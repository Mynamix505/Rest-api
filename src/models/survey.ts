/**
 * Типи запитань:
 * - text: вільний ввід тексту
 * - single_choice: вибір одного варіанту
 * - multiple_choice: вибір декількох варіантів
 */
export type QuestionType = 'text' | 'single_choice' | 'multiple_choice';

/**
 * Інтерфейс запитання
 */
export interface Question {
  id: string;
  text: string;
  type: QuestionType;
  options?: string[]; // Лише для типів з вибором
  required: boolean; // Чи є запитання обов'язковим
  correctAnswer?: string | string[]; // Правильна відповідь (для режиму тесту)
}

/**
 * Інтерфейс опитування
 */
export interface Survey {
  id: string;
  title: string;
  description: string;
  questions: Question[];
  createdAt: Date;
}

/**
 * Запит на створення опитування (без ID та дати)
 */
export interface CreateSurveyDTO {
  title: string;
  description: string;
  questions: Omit<Question, 'id'>[];
}
