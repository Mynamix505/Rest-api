import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Survey } from '../types';
import { PlusCircle, Edit, Trash2, Play, BarChart3 } from 'lucide-react';

interface Props {
  onCreate: () => void;
  onEdit: (id: string) => void;
  onTake: (id: string) => void;
  onResults: (id: string) => void;
}

export function SurveyList({ onCreate, onEdit, onTake, onResults }: Props) {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSurveys();
  }, []);

  const loadSurveys = async () => {
    try {
      const data = await api.getAllSurveys();
      setSurveys(data);
    } catch (error) {
      console.error('Failed to load surveys', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Ви впевнені, що хочете видалити це опитування?')) {
      try {
        await api.deleteSurvey(id);
        setSurveys(surveys.filter(s => s.id !== id));
      } catch (error) {
        alert('Помилка при видаленні');
      }
    }
  };

  if (loading) return <div>Завантаження...</div>;

  return (
    <div className="survey-list-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2>Доступні опитування</h2>
        <button className="btn btn-primary" onClick={onCreate}>
          <PlusCircle size={18} /> Створити опитування
        </button>
      </div>

      <div className="card" style={{ borderTop: 'none', padding: 0 }}>
        {surveys.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>
            Опитувань поки немає. Створіть перше!
          </div>
        ) : (
          surveys.map(survey => (
            <div key={survey.id} className="survey-item">
              <div className="survey-info">
                <h3>{survey.title}</h3>
                <p className="card-description" style={{ marginBottom: 0 }}>
                  {survey.description || 'Немає опису'}
                </p>
              </div>
              <div className="survey-actions">
                <button className="btn btn-secondary" onClick={() => onTake(survey.id)} title="Пройти">
                  <Play size={16} />
                </button>
                <button className="btn btn-secondary" onClick={() => onResults(survey.id)} title="Результати">
                  <BarChart3 size={16} />
                </button>
                <button className="btn btn-secondary" onClick={() => onEdit(survey.id)} title="Редагувати">
                  <Edit size={16} />
                </button>
                <button className="btn btn-danger" onClick={() => handleDelete(survey.id)} title="Видалити">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
