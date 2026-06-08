import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import surveyRoutes from './routes/survey.routes';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Статичні файли (фронтенд)
app.use(express.static(path.join(__dirname, '../public')));

// Маршрути
app.use('/api/surveys', surveyRoutes);

// Головна сторінка (якщо не знайдено статичний файл, повертаємо index.html для SPA)
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  res.sendFile(path.join(__dirname, '../public/index.html'), (err) => {
    if (err) {
      res.status(200).send('API сервісу опитувань працює. Фронтенд ще не зібрано.');
    }
  });
});

// Обробка 404
app.use((req, res) => {
  res.status(404).json({ message: 'Маршрут не знайдено' });
});

export default app;
