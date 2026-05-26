import express from 'express';
import { SurveyController } from '../controllers/survey.controller';

const router = express.Router();

// Маршрути для опитувань
router.get('/', SurveyController.getAllSurveys);
router.post('/', SurveyController.createSurvey);
router.get('/:id', SurveyController.getSurveyById);
router.put('/:id', SurveyController.updateSurvey);
router.delete('/:id', SurveyController.deleteSurvey);

// Маршрути для відповідей та результатів
router.post('/:id/responses', SurveyController.submitResponse);
router.get('/:id/results', SurveyController.getResults);

export default router;
