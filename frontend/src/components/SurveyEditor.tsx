import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Question, QuestionType } from '../types';
import { Plus, Trash, Save, X, GripVertical } from 'lucide-react';

interface Props {
  surveyId?: string;
  onCancel: () => void;
  onSave: () => void;
}

export function SurveyEditor({ surveyId, onCancel, onSave }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [questions, setQuestions] = useState<Omit<Question, 'id'>[]>([]);
  const [loading, setLoading] = useState(!!surveyId);

  useEffect(() => {
    if (surveyId) {
      api.getSurveyById(surveyId).then(data => {
        setTitle(data.title);
        setDescription(data.description);
        setQuestions(data.questions);
        setLoading(false);
      });
    }
  }, [surveyId]);

  const addQuestion = () => {
    setQuestions([...questions, { text: '', type: 'text', options: [], required: false }]);
  };

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const updateQuestion = (index: number, data: any) => {
    const newQuestions = [...questions];
    newQuestions[index] = { ...newQuestions[index], ...data };
    setQuestions(newQuestions);
  };

  const toggleRequired = (index: number) => {
    updateQuestion(index, { required: !questions[index].required });
  };

  const setCorrectAnswer = (qIndex: number, value: any) => {
    updateQuestion(qIndex, { correctAnswer: value });
  };

  const toggleCorrectOption = (qIndex: number, option: string) => {
    const current = (questions[qIndex].correctAnswer as string[]) || [];
    const next = current.includes(option)
      ? current.filter(o => o !== option)
      : [...current, option];
    setCorrectAnswer(qIndex, next);
  };

  const addOption = (qIndex: number) => {
    const newQuestions = [...questions];
    newQuestions[qIndex].options = [...(newQuestions[qIndex].options || []), `Варіант ${(newQuestions[qIndex].options?.length || 0) + 1}`];
    setQuestions(newQuestions);
  };

  const removeOption = (qIndex: number, oIndex: number) => {
    const newQuestions = [...questions];
    newQuestions[qIndex].options = newQuestions[qIndex].options?.filter((_, i) => i !== oIndex);
    setQuestions(newQuestions);
  };

  const updateOption = (qIndex: number, oIndex: number, value: string) => {
    const newQuestions = [...questions];
    if (newQuestions[qIndex].options) {
      newQuestions[qIndex].options![oIndex] = value;
    }
    setQuestions(newQuestions);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return alert('Вкажіть назву опитування');
    if (questions.length === 0) return alert('Додайте хоча б одне запитання');

    const data = { title, description, questions };
    try {
      if (surveyId) {
        await api.updateSurvey(surveyId, data);
      } else {
        await api.createSurvey(data);
      }
      onSave();
    } catch (error) {
      alert('Помилка при збереженні');
    }
  };

  if (loading) return <div>Завантаження...</div>;

  return (
    <div className="editor-container">
      <form onSubmit={handleSubmit}>
        <div className="card">
          <input 
            className="form-input" 
            style={{ fontSize: '2rem', fontWeight: 'bold', border: 'none', borderBottom: '1px solid #ddd', borderRadius: 0, padding: '0.5rem 0' }}
            placeholder="Назва опитування"
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
          <textarea 
            className="form-textarea" 
            style={{ border: 'none', marginTop: '1rem', padding: 0 }}
            placeholder="Опис опитування"
            value={description}
            onChange={e => setDescription(e.target.value)}
          />
        </div>

        {questions.map((q, qIndex) => (
          <div key={qIndex} className="question-card">
            <div className="question-card-header">
              <input 
                className="form-input"
                style={{ width: '70%', fontWeight: '500' }}
                placeholder="Запитання"
                value={q.text}
                onChange={e => updateQuestion(qIndex, { text: e.target.value })}
              />
              <select 
                className="form-select"
                style={{ width: '25%' }}
                value={q.type}
                onChange={e => updateQuestion(qIndex, { type: e.target.value as QuestionType })}
              >
                <option value="text">Текст</option>
                <option value="single_choice">Один вибір</option>
                <option value="multiple_choice">Кілька виборів</option>
              </select>
            </div>

            {(q.type === 'single_choice' || q.type === 'multiple_choice') && (
              <div className="options-container">
                <p style={{ fontSize: '0.8rem', color: '#666', marginBottom: '0.5rem' }}>Позначте правильні відповіді (для тестів):</p>
                {q.options?.map((opt, oIndex) => (
                  <div key={oIndex} className="option-item">
                    <input 
                      type={q.type === 'single_choice' ? 'radio' : 'checkbox'} 
                      name={`correct-${qIndex}`}
                      checked={q.type === 'single_choice' ? q.correctAnswer === opt : (q.correctAnswer as string[])?.includes(opt)}
                      onChange={() => q.type === 'single_choice' ? setCorrectAnswer(qIndex, opt) : toggleCorrectOption(qIndex, opt)}
                    />
                    <input 
                      className="form-input"
                      style={{ border: 'none', borderBottom: '1px solid transparent' }}
                      value={opt}
                      onChange={e => updateOption(qIndex, oIndex, e.target.value)}
                      onFocus={e => (e.target.style.borderBottom = '1px solid #ddd')}
                      onBlur={e => (e.target.style.borderBottom = '1px solid transparent')}
                    />
                    <button type="button" className="btn btn-danger" onClick={() => removeOption(qIndex, oIndex)}>
                      <X size={14} />
                    </button>
                  </div>
                ))}
                <button type="button" className="btn btn-secondary" onClick={() => addOption(qIndex)}>
                  <Plus size={14} /> Додати варіант
                </button>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '1rem', marginTop: '1rem', borderTop: '1px solid #eee', paddingTop: '0.5rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem' }}>
                <input type="checkbox" checked={q.required} onChange={() => toggleRequired(qIndex)} />
                Обов'язкове питання
              </label>
              <button type="button" className="btn btn-danger" onClick={() => removeQuestion(qIndex)}>
                <Trash size={16} /> Видалити
              </button>
            </div>
          </div>
        ))}

        <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', justifyContent: 'center' }}>
          <button type="button" className="btn btn-secondary" onClick={addQuestion}>
            <Plus size={18} /> Додати запитання
          </button>
        </div>

        <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', display: 'flex', gap: '1rem' }}>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>Скасувати</button>
          <button type="submit" className="btn btn-primary">
            <Save size={18} /> Зберегти
          </button>
        </div>
      </form>
    </div>
  );
}
