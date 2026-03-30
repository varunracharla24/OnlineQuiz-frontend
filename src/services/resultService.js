import api from './api';

export const submitQuiz = async (quizId, answers) => {
  try {
    const response = await api.post(`/quizzes/${quizId}/submit`, { answers });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getResult = async (resultId) => {
  try {
    const response = await api.get(`/results/${resultId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getUserResults = async () => {
  try {
    const response = await api.get('/results');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};
