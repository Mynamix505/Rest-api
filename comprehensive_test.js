import http from 'http';

const PORT = 3000;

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

async function runComprehensiveTests() {
  console.log('=== Повне тестування сервісу опитувань ===');

  try {
    // 1. Створення опитування про каву
    console.log('\n[1] Створення опитування про каву...');
    const coffeeSurvey = {
      title: 'Опитування про каву',
      description: 'Дізнаємось ваші вподобання',
      questions: [
        { text: 'Яку каву ви любите?', type: 'single_choice', options: ['Арабіка', 'Робуста', 'Бленд'] },
        { text: 'Як часто п\'єте?', type: 'single_choice', options: ['Щодня', 'Кілька разів на тиждень', 'Рідко'] },
        { text: 'Добавки до кави?', type: 'multiple_choice', options: ['Молоко', 'Цукор', 'Сироп', 'Кориця'] },
        { text: 'Ваші побажання баристі?', type: 'text' }
      ]
    };
    const createRes = await request('POST', '/api/surveys', coffeeSurvey);
    console.log('Статус:', createRes.status);
    const surveyId = createRes.body.id;
    const questions = createRes.body.questions;
    console.log('ID опитування:', surveyId);

    // 2. Подання декількох відповідей для статистики
    console.log('\n[2] Подання 3-х різних відповідей для статистики...');
    
    const responses = [
      {
        answers: [
          { questionId: questions[0].id, value: 'Арабіка' },
          { questionId: questions[1].id, value: 'Щодня' },
          { questionId: questions[2].id, value: ['Молоко', 'Цукор'] },
          { questionId: questions[3].id, value: 'Більше пінки!' }
        ]
      },
      {
        answers: [
          { questionId: questions[0].id, value: 'Арабіка' },
          { questionId: questions[1].id, value: 'Рідко' },
          { questionId: questions[2].id, value: ['Сироп'] },
          { questionId: questions[3].id, value: 'Без цукру, будь ласка' }
        ]
      },
      {
        answers: [
          { questionId: questions[0].id, value: 'Робуста' },
          { questionId: questions[1].id, value: 'Щодня' },
          { questionId: questions[2].id, value: ['Молоко', 'Сироп', 'Кориця'] },
          { questionId: questions[3].id, value: 'Дуже гарячу' }
        ]
      }
    ];

    for (const resp of responses) {
      const r = await request('POST', `/api/surveys/${surveyId}/responses`, resp);
      console.log(`Подано відповідь: ${r.status}`);
    }

    // 3. Перевірка аналітики (скорингу)
    console.log('\n[3] Отримання аналітики результатів...');
    const resultsRes = await request('GET', `/api/surveys/${surveyId}/results`);
    console.log('Статус:', resultsRes.status);
    console.log('Усього респондентів:', resultsRes.body.totalResponses);
    
    resultsRes.body.results.forEach((res, i) => {
      console.log(`\nЗапитання ${i+1}: ${res.questionText}`);
      if (res.type === 'text') {
        console.log('Текстові відповіді:', res.answers);
      } else {
        console.log('Статистика:', JSON.stringify(res.stats));
      }
    });

    // 4. Оновлення опитування (зміна назви)
    console.log('\n[4] Оновлення назви опитування...');
    const updatedData = { ...coffeeSurvey, title: 'Опитування про каву (ОНОВЛЕНО)' };
    const updateRes = await request('PUT', `/api/surveys/${surveyId}`, updatedData);
    console.log('Статус:', updateRes.status, 'Нова назва:', updateRes.body.title);

    // 5. Видалення опитування
    console.log('\n[5] Видалення опитування...');
    const deleteRes = await request('DELETE', `/api/surveys/${surveyId}`);
    console.log('Статус:', deleteRes.status);

    // 6. Перевірка видалення (має бути 404)
    console.log('\n[6] Перевірка доступу до видаленого опитування...');
    const finalCheck = await request('GET', `/api/surveys/${surveyId}`);
    console.log('Статус (очікується 404):', finalCheck.status);

    console.log('\n=== Тестування завершено успішно ===');
    process.exit(0);
  } catch (err) {
    console.error('\n!!! Помилка під час тестування:', err);
    process.exit(1);
  }
}

setTimeout(runComprehensiveTests, 2000);
