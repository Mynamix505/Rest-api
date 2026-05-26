import http from 'http';

const PORT = 3000;
const BASE_URL = `http://localhost:${PORT}/api/surveys`;

async function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: PORT,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            body: data ? JSON.parse(data) : null
          });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runTests() {
  console.log('--- Початок тестування API ---');

  // 1. Створення опитування
  console.log('\n1. Створення опитування...');
  const surveyData = {
    title: 'Тестове опитування',
    description: 'Це опис для тестування',
    questions: [
      { text: 'Ваше ім\'я?', type: 'text' },
      { text: 'Ваша улюблена мова?', type: 'single_choice', options: ['JS', 'TS', 'Python'] },
      { text: 'Що ви знаєте?', type: 'multiple_choice', options: ['HTML', 'CSS', 'React'] }
    ]
  };
  const createRes = await request('POST', '/api/surveys', surveyData);
  console.log('Статус:', createRes.status);
  const surveyId = createRes.body.id;
  console.log('Створено ID:', surveyId);

  // 2. Отримання списку
  console.log('\n2. Отримання списку опитувань...');
  const listRes = await request('GET', '/api/surveys');
  console.log('Статус:', listRes.status, 'Кількість:', listRes.body.length);

  // 3. Подання відповіді
  console.log('\n3. Подання відповіді...');
  const qId1 = createRes.body.questions[0].id;
  const qId2 = createRes.body.questions[1].id;
  const responseData = {
    answers: [
      { questionId: qId1, value: 'Іван' },
      { questionId: qId2, value: 'TS' }
    ]
  };
  const respRes = await request('POST', `/api/surveys/${surveyId}/responses`, responseData);
  console.log('Статус:', respRes.status);

  // 4. Отримання результатів
  console.log('\n4. Отримання результатів...');
  const resultsRes = await request('GET', `/api/surveys/${surveyId}/results`);
  console.log('Статус:', resultsRes.status);
  console.log('Усього відповідей:', resultsRes.body.totalResponses);

  console.log('\n--- Тестування завершено ---');
  process.exit(0);
}

// Затримка для запуску сервера
setTimeout(runTests, 2000);
