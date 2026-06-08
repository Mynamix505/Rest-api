import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { SurveyResults as ISurveyResults } from '../types';
import { ArrowLeft, Users } from 'lucide-react';

interface Props {
  surveyId: string;
  onBack: () => void;
}

export function SurveyResults({ surveyId, onBack }: Props) {
  const [results, setResults] = useState<ISurveyResults | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getResults(surveyId).then(data => {
      setResults(data);
      setLoading(false);
    });
  }, [surveyId]);

  if (loading || !results) return <div>Завантаження...</div>;

  return (
    <div className="results-container">
      <button className="btn btn-secondary" onClick={onBack} style={{ marginBottom: '1rem' }}>
        <ArrowLeft size={16} /> Назад до списку
      </button>

      <div className="card">
        <h2 className="card-title">Результати: {results.surveyTitle}</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
          <Users size={18} />
          <span>Всього відповідей: {results.totalResponses}</span>
        </div>
      </div>

      {results.results.map((res, index) => (
        <div key={index} className="card" style={{ borderTop: 'none', borderLeft: '5px solid var(--primary-color)' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>{res.questionText}</h3>
          
          {res.type === 'text' ? (
            <div className="text-answers">
              {res.answers?.length === 0 ? (
                <p style={{ fontStyle: 'italic', color: '#999' }}>Відповідей поки немає</p>
              ) : (
                <ul style={{ paddingLeft: '1.2rem' }}>
                  {res.answers?.map((ans, i) => (
                    <li key={i} style={{ marginBottom: '0.5rem' }}>{ans}</li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <div className="stats-container">
              {Object.entries(res.stats || {}).map(([option, count]) => {
                const percentage = results.totalResponses > 0 
                  ? Math.round((count / results.totalResponses) * 100) 
                  : 0;
                return (
                  <div key={option} className="result-item" style={{ marginBottom: '1rem' }}>
                    <div className="stats-label">
                      <span>{option}</span>
                      <span style={{ fontWeight: 'bold' }}>{count} ({percentage}%)</span>
                    </div>
                    <div className="stats-bar-container">
                      <div className="stats-bar" style={{ width: `${percentage}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
