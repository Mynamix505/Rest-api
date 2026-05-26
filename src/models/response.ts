/**
 * Відповідь на конкретне запитання
 */
export interface Answer {
  questionId: string;
  value: string | string[]; // Рядок для text/single_choice, масив для multiple_choice
}

/**
 * Відповідь користувача на все опитування
 */
export interface SurveyResponse {
  id: string;
  surveyId: string;
  answers: Answer[];
  submittedAt: Date;
}

/**
 * Запит на подання відповіді
 */
export interface CreateResponseDTO {
  surveyId: string;
  answers: Answer[];
}
