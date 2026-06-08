import { useState, useEffect } from 'react';
import { SurveyList } from './components/SurveyList';
import { SurveyEditor } from './components/SurveyEditor';
import { SurveyTake } from './components/SurveyTake';
import { SurveyResults } from './components/SurveyResults';
import { Survey } from './types';

type View = 'list' | 'create' | 'edit' | 'take' | 'results';

function App() {
  const [view, setView] = useState<View>('list');
  const [selectedSurveyId, setSelectedSurveyId] = useState<string | null>(null);

  const navigateToList = () => {
    setView('list');
    setSelectedSurveyId(null);
  };

  const navigateToCreate = () => {
    setView('create');
  };

  const navigateToEdit = (id: string) => {
    setSelectedSurveyId(id);
    setView('edit');
  };

  const navigateToTake = (id: string) => {
    setSelectedSurveyId(id);
    setView('take');
  };

  const navigateToResults = (id: string) => {
    setSelectedSurveyId(id);
    setView('results');
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1 onClick={navigateToList} style={{ cursor: 'pointer' }}>
          📋 Сервіс опитувань
        </h1>
      </header>

      <main className="app-content">
        {view === 'list' && (
          <SurveyList 
            onCreate={navigateToCreate} 
            onEdit={navigateToEdit} 
            onTake={navigateToTake}
            onResults={navigateToResults}
          />
        )}
        {view === 'create' && (
          <SurveyEditor onCancel={navigateToList} onSave={navigateToList} />
        )}
        {view === 'edit' && selectedSurveyId && (
          <SurveyEditor 
            surveyId={selectedSurveyId} 
            onCancel={navigateToList} 
            onSave={navigateToList} 
          />
        )}
        {view === 'take' && selectedSurveyId && (
          <SurveyTake surveyId={selectedSurveyId} onCancel={navigateToList} onComplete={navigateToList} />
        )}
        {view === 'results' && selectedSurveyId && (
          <SurveyResults surveyId={selectedSurveyId} onBack={navigateToList} />
        )}
      </main>

      <footer className="app-footer">
        <p>&copy; 2026 Сервіс опитувань. Всі права захищені.</p>
      </footer>
    </div>
  );
}

export default App;
