import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import type { Survey, CreateSurveyDTO, Question } from '../models/survey';
import type { SurveyResponse, CreateResponseDTO } from '../models/response';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, '../../data');
const SURVEYS_FILE = path.join(DATA_DIR, 'surveys.json');
const RESPONSES_FILE = path.join(DATA_DIR, 'responses.json');

/**
 * Сервіс для роботи з опитуваннями та відповідями
 */
export class SurveyService {
  private async ensureDataDir(): Promise<void> {
    try {
      await fs.access(DATA_DIR);
    } catch {
      await fs.mkdir(DATA_DIR, { recursive: true });
    }
  }

  private async readJson<T>(filePath: string): Promise<T[]> {
    try {
      const data = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  private async writeJson<T>(filePath: string, data: T[]): Promise<void> {
    await this.ensureDataDir();
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
  }

  // Опитування
  async getAllSurveys(): Promise<Survey[]> {
    return this.readJson<Survey>(SURVEYS_FILE);
  }

  async getSurveyById(id: string): Promise<Survey | undefined> {
    const surveys = await this.getAllSurveys();
    return surveys.find(s => s.id === id);
  }

  async createSurvey(dto: CreateSurveyDTO): Promise<Survey> {
    const surveys = await this.getAllSurveys();
    
    const newSurvey: Survey = {
      id: uuidv4(),
      title: dto.title,
      description: dto.description,
      questions: dto.questions.map(q => ({ ...q, id: uuidv4() } as Question)),
      createdAt: new Date()
    };

    surveys.push(newSurvey);
    await this.writeJson(SURVEYS_FILE, surveys);
    return newSurvey;
  }

  async updateSurvey(id: string, dto: CreateSurveyDTO): Promise<Survey | undefined> {
    const surveys = await this.getAllSurveys();
    const index = surveys.findIndex(s => s.id === id);
    
    if (index === -1) return undefined;

    const updatedSurvey: Survey = {
      ...surveys[index],
      title: dto.title,
      description: dto.description,
      questions: dto.questions.map(q => ({ 
        ...q, 
        id: (q as any).id || uuidv4() 
      } as Question))
    };

    surveys[index] = updatedSurvey;
    await this.writeJson(SURVEYS_FILE, surveys);
    return updatedSurvey;
  }

  async deleteSurvey(id: string): Promise<boolean> {
    const surveys = await this.getAllSurveys();
    const filtered = surveys.filter(s => s.id !== id);
    
    if (filtered.length === surveys.length) return false;

    await this.writeJson(SURVEYS_FILE, filtered);
    return true;
  }

  // Відповіді
  async getAllResponses(): Promise<SurveyResponse[]> {
    return this.readJson<SurveyResponse>(RESPONSES_FILE);
  }

  async submitResponse(dto: CreateResponseDTO): Promise<SurveyResponse> {
    const responses = await this.getAllResponses();
    
    const newResponse: SurveyResponse = {
      id: uuidv4(),
      surveyId: dto.surveyId,
      answers: dto.answers,
      submittedAt: new Date()
    };

    responses.push(newResponse);
    await this.writeJson(RESPONSES_FILE, responses);
    return newResponse;
  }

  async getResponsesBySurveyId(surveyId: string): Promise<SurveyResponse[]> {
    const responses = await this.getAllResponses();
    return responses.filter(r => r.surveyId === surveyId);
  }

  /**
   * Отримання результатів опитування (скоринг)
   */
  async getSurveyResults(surveyId: string) {
    const survey = await this.getSurveyById(surveyId);
    if (!survey) return null;

    const responses = await this.getResponsesBySurveyId(surveyId);
    
    const results = survey.questions.map(question => {
      const answers = responses.flatMap(r => 
        r.answers.filter(a => a.questionId === question.id).map(a => a.value)
      );

      const stats: Record<string, number> = {};

      if (question.type === 'text') {
        return {
          questionId: question.id,
          questionText: question.text,
          type: question.type,
          answers: answers as string[]
        };
      }

      // Для типів з вибором рахуємо кількість кожного варіанту
      question.options?.forEach(opt => stats[opt] = 0);
      
      answers.forEach(val => {
        if (Array.isArray(val)) {
          val.forEach(v => {
            if (stats[v] !== undefined) stats[v]++;
          });
        } else {
          if (stats[val] !== undefined) stats[val]++;
        }
      });

      return {
        questionId: question.id,
        questionText: question.text,
        type: question.type,
        stats,
        totalResponses: responses.length
      };
    });

    return {
      surveyTitle: survey.title,
      totalResponses: responses.length,
      results
    };
  }
}
