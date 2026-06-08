const API_BASE = '/api/surveys';

export const api = {
  async getAllSurveys() {
    const res = await fetch(API_BASE);
    return res.json();
  },
  async getSurveyById(id: string) {
    const res = await fetch(`${API_BASE}/${id}`);
    return res.json();
  },
  async createSurvey(data: any) {
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },
  async updateSurvey(id: string, data: any) {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },
  async deleteSurvey(id: string) {
    const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
    return res.status === 204;
  },
  async submitResponse(surveyId: string, answers: any) {
    const res = await fetch(`${API_BASE}/${surveyId}/responses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers })
    });
    return res.json();
  },
  async getResults(surveyId: string) {
    const res = await fetch(`${API_BASE}/${surveyId}/results`);
    return res.json();
  }
};
