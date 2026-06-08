import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Survey, Answer } from '../types';
import { Send, ArrowLeft } from 'lucide-react';

interface Props {
  surveyId: string;
  onCancel: () => void;
  onComplete: () => void;
}

export function SurveyTake({ surveyId, onCancel, onComplete }: Props) {
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getSurveyById(surveyId).then(data => {
      setSurvey(data);
      setLoading(false);
    });
  }, [surveyId]);

  const handleAnswerChange = (questionId: string, value: any) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleMultipleChoice = (questionId: string, option: string) => {
    const current = answers[questionId] || [];
    const next = current.includes(option)
      ? current.filter((o: string) => o !== option)
      : [...current, option];
    handleAnswerChange(questionId, next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!survey) return;

    // Перевірка обов'язкових питань
    const unansweredRequired = survey.questions.filter(q => 
      q.required && (!answers[q.id] || (Array.isArray(answers[q.id]) && answers[q.id].length === 0))
    );

    if (unansweredRequired.length > 0) {
      alert(`Будь ласка, дайте відповідь на всі обов'язкові питання: ${unansweredRequired.map(q => q.text).join(', ')}`);
      return;
    }

    const formattedAnswers: Answer[] = Object.entries(answers).map(([questionId, value]) => ({
      questionId,
      value
    }));

    try {
      await api.submitResponse(surveyId, formattedAnswers);
      alert('Дякуємо! Вашу відповідь збережено.');
      onComplete();
    } catch (error) {
      alert('Помилка при відправці');
    }
  };

  if (loading || !survey) return <div>Завантаження...</div>;

  return (
    <div className="take-container">
      <button className="btn btn-secondary" onClick={onCancel} style={{ marginBottom: '1rem' }}>
        <ArrowLeft size={16} /> Назад до списку
      </button>

      <div className="card">
        <h2 className="card-title">{survey.title}</h2>
        <p className="card-description">{survey.description}</p>
      </div>

      <form onSubmit={handleSubmit}>
        {survey.questions.map(q => (
          <div key={q.id} className="card" style={{ borderTop: 'none', borderLeft: '5px solid var(--primary-color)' }}>
            <p className="form-label">
              {q.text} {q.required && <span style={{ color: 'red' }}>*</span>}
            </p>
            
            {q.type === 'text' && (
              <input 
                className="form-input"
                placeholder="Ваша відповідь"
                value={answers[q.id] || ''}
                onChange={e => handleAnswerChange(q.id, e.target.value)}
                required
              />
            )}

            {q.type === 'single_choice' && (
              <div className="options-list">
                {q.options?.map(opt => (
                  <label key={opt} className="option-item" style={{ cursor: 'pointer', display: 'flex', padding: '0.5rem 0' }}>
                    <input 
                      type="radio" 
                      name={q.id} 
                      value={opt}
                      checked={answers[q.id] === opt}
                      onChange={() => handleAnswerChange(q.id, opt)}
                      required
                    />
                    <span style={{ marginLeft: '0.5rem' }}>{opt}</span>
                  </label>
                ))}
              </div>
            )}

            {q.type === 'multiple_choice' && (
              <div className="options-list">
                {q.options?.map(opt => (
                  <label key={opt} className="option-item" style={{ cursor: 'pointer', display: 'flex', padding: '0.5rem 0' }}>
                    <input 
                      type="checkbox" 
                      value={opt}
                      checked={(answers[q.id] || []).includes(opt)}
                      onChange={() => handleMultipleChoice(q.id, opt)}
                    />
                    <span style={{ marginLeft: '0.5rem' }}>{opt}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        ))}

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem' }}>
          <button type="submit" className="btn btn-primary btn-lg" style={{ padding: '0.75rem 2rem', fontSize: '1rem' }}>
            <Send size={18} /> Надіслати
          </button>
        </div>
      </form>
    </div>
  );
}
