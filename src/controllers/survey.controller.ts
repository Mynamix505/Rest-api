import express from 'express';
import { SurveyService } from '../services/survey.service';

const surveyService = new SurveyService();

/**
 * Контролер для обробки запитів, пов'язаних з опитуваннями
 */
export class SurveyController {
  
  static async getAllSurveys(req: express.Request, res: express.Response) {
    try {
      const surveys = await surveyService.getAllSurveys();
      res.json(surveys);
    } catch (error) {
      res.status(500).json({ message: 'Помилка при отриманні опитувань', error });
    }
  }

  static async getSurveyById(req: express.Request, res: express.Response) {
    try {
      const survey = await surveyService.getSurveyById(req.params.id);
      if (!survey) {
        return res.status(404).json({ message: 'Опитування не знайдено' });
      }
      res.json(survey);
    } catch (error) {
      res.status(500).json({ message: 'Помилка при отриманні опитування', error });
    }
  }

  static async createSurvey(req: express.Request, res: express.Response) {
    try {
      const newSurvey = await surveyService.createSurvey(req.body);
      res.status(201).json(newSurvey);
    } catch (error) {
      res.status(500).json({ message: 'Помилка при створенні опитування', error });
    }
  }

  static async updateSurvey(req: express.Request, res: express.Response) {
    try {
      const updated = await surveyService.updateSurvey(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ message: 'Опитування не знайдено' });
      }
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: 'Помилка при оновленні опитування', error });
    }
  }

  static async deleteSurvey(req: express.Request, res: express.Response) {
    try {
      const deleted = await surveyService.deleteSurvey(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: 'Опитування не знайдено' });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: 'Помилка при видаленні опитування', error });
    }
  }

  static async submitResponse(req: express.Request, res: express.Response) {
    try {
      const { id } = req.params;
      const response = await surveyService.submitResponse({
        surveyId: id,
        answers: req.body.answers
      });
      res.status(201).json(response);
    } catch (error) {
      res.status(500).json({ message: 'Помилка при поданні відповіді', error });
    }
  }

  static async getResults(req: express.Request, res: express.Response) {
    try {
      const results = await surveyService.getSurveyResults(req.params.id);
      if (!results) {
        return res.status(404).json({ message: 'Опитування не знайдено' });
      }
      res.json(results);
    } catch (error) {
      res.status(500).json({ message: 'Помилка при отриманні результатів', error });
    }
  }
}
