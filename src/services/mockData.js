import { questionsMap } from './questionsMap';

const MOCK_DATA = {
  quizzes: [
    {
      id: "1",
      title: "Java Masterclass",
      description: "Test your core Java programming skills.",
      category: "Java",
      domain: "Education & Tech",
      imageUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg",
      questionCount: 20,
      timeLimitMinutes: 20
    },
    {
      id: "2",
      title: "Python Pro",
      description: "Evaluate your Python knowledge.",
      category: "Python",
      domain: "Education & Tech",
      imageUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg",
      questionCount: 20,
      timeLimitMinutes: 20
    },
    {
      id: "3",
      title: "Cricket Legends",
      description: "Test your knowledge of international cricket history and rules.",
      category: "Cricket",
      domain: "Sports",
      imageUrl: "https://cdn-icons-png.flaticon.com/512/3311/3311586.png",
      questionCount: 20,
      timeLimitMinutes: 20
    },
    {
      id: "4",
      title: "Badminton Basics",
      description: "How well do you know the rules and champions of Badminton?",
      category: "Badminton",
      domain: "Sports",
      imageUrl: "https://cdn-icons-png.flaticon.com/512/3412/3412803.png",
      questionCount: 20,
      timeLimitMinutes: 20
    },
    {
      id: "5",
      title: "World History",
      description: "A deep dive into ancient and modern world history.",
      category: "History",
      domain: "General Knowledge",
      imageUrl: "https://cdn-icons-png.flaticon.com/512/2906/2906101.png",
      questionCount: 20,
      timeLimitMinutes: 20
    },
    {
      id: "6",
      title: "Global Geography",
      description: "Test your knowledge of countries, capitals, and natural wonders.",
      category: "Geography",
      domain: "General Knowledge",
      imageUrl: "https://cdn-icons-png.flaticon.com/512/1004/1004604.png",
      questionCount: 20,
      timeLimitMinutes: 20
    }
  ],
  questions: questionsMap,
  results: []
};

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const getMockQuizzes = async () => {
  await delay(300);
  return MOCK_DATA.quizzes;
};

export const getMockQuizById = async (id) => {
  await delay(100);
  return MOCK_DATA.quizzes.find(q => q.id === id);
};

export const getMockQuestions = async (quizId) => {
  await delay(300);
  return MOCK_DATA.questions[quizId] || [];
};

export const submitMockResult = async (resultData) => {
  await delay(500);
  resultData.id = Math.random().toString(36).substring(7);
  resultData.date = new Date().toISOString();
  
  const qs = MOCK_DATA.questions[resultData.quizId] || [];
  resultData.detailedAnswers = qs.map((q, idx) => {
    const userAnswer = resultData.answers[idx];
    const isCorrect = userAnswer === q.correctAnswer;
    return {
      text: q.text,
      userAnswer: userAnswer || "Did not answer",
      correctAnswer: q.correctAnswer,
      isCorrect,
      explanation: q.explanation
    };
  });

  MOCK_DATA.results.push(resultData);
  return resultData;
};

export const getMockMyResults = async () => {
  await delay(300);
  return MOCK_DATA.results;
};

export const getMockAllResults = async () => {
  await delay(300);
  return MOCK_DATA.results;
};

// ---- Admin CRUD Operations ----

let nextId = 7; // next quiz id counter

export const addMockQuiz = async (quizData) => {
  await delay(300);
  const newQuiz = {
    ...quizData,
    id: String(nextId++),
    questionCount: 0
  };
  MOCK_DATA.quizzes.push(newQuiz);
  MOCK_DATA.questions[newQuiz.id] = [];
  return newQuiz;
};

export const updateMockQuiz = async (id, quizData) => {
  await delay(300);
  const idx = MOCK_DATA.quizzes.findIndex(q => q.id === id);
  if (idx === -1) throw new Error("Quiz not found");
  MOCK_DATA.quizzes[idx] = { ...MOCK_DATA.quizzes[idx], ...quizData };
  return MOCK_DATA.quizzes[idx];
};

export const deleteMockQuiz = async (id) => {
  await delay(300);
  MOCK_DATA.quizzes = MOCK_DATA.quizzes.filter(q => q.id !== id);
  delete MOCK_DATA.questions[id];
  return { success: true };
};

export const addMockQuestion = async (quizId, questionData) => {
  await delay(200);
  if (!MOCK_DATA.questions[quizId]) MOCK_DATA.questions[quizId] = [];
  const newQ = {
    ...questionData,
    id: 'q' + Math.random().toString(36).substring(7)
  };
  MOCK_DATA.questions[quizId].push(newQ);
  // Update question count
  const quiz = MOCK_DATA.quizzes.find(q => q.id === quizId);
  if (quiz) quiz.questionCount = MOCK_DATA.questions[quizId].length;
  return newQ;
};

export const deleteMockQuestion = async (quizId, questionId) => {
  await delay(200);
  if (MOCK_DATA.questions[quizId]) {
    MOCK_DATA.questions[quizId] = MOCK_DATA.questions[quizId].filter(q => q.id !== questionId);
    const quiz = MOCK_DATA.quizzes.find(q => q.id === quizId);
    if (quiz) quiz.questionCount = MOCK_DATA.questions[quizId].length;
  }
  return { success: true };
};
