import {
  getMockQuizzes,
  getMockQuizById,
  getMockQuestions,
  submitMockResult,
  getMockMyResults,
  getMockAllResults,
  addMockQuiz,
  updateMockQuiz,
  deleteMockQuiz,
  addMockQuestion,
  deleteMockQuestion
} from './mockData';

export const getAllQuizzes = async () => {
  return await getMockQuizzes();
};

export const getQuizById = async (id) => {
  return await getMockQuizById(id);
};

export const getQuestions = async (quizId) => {
  return await getMockQuestions(quizId);
};

export const submitResult = async (resultData) => {
  return await submitMockResult(resultData);
};

export const getMyResults = async () => {
  return await getMockMyResults();
};

export const getAllResults = async () => {
  return await getMockAllResults();
};

// Admin CRUD
export const addQuiz = async (quizData) => {
  return await addMockQuiz(quizData);
};

export const updateQuiz = async (id, quizData) => {
  return await updateMockQuiz(id, quizData);
};

export const deleteQuiz = async (id) => {
  return await deleteMockQuiz(id);
};

export const addQuestion = async (quizId, questionData) => {
  return await addMockQuestion(quizId, questionData);
};

export const deleteQuestion = async (quizId, questionId) => {
  return await deleteMockQuestion(quizId, questionId);
};