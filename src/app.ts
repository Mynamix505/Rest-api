import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import surveyRoutes from './routes/survey.routes';

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Маршрути
app.use('/api/surveys', surveyRoutes);

// Головна сторінка
app.get('/', (req, res) => {
  res.send('API сервісу опитувань працює (Частина 2 Практики)');
});

// Обробка 404
app.use((req, res) => {
  res.status(404).json({ message: 'Маршрут не знайдено' });
});

export default app;
