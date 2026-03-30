import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getQuizById, getQuestions, submitResult } from '../services/quizService';
import { useAuth } from '../context/AuthContext';

function QuizPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(20 * 60);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    Promise.all([getQuizById(id), getQuestions(id)])
      .then(([qData, qsData]) => {
        setQuiz(qData);
        setQuestions(qsData);
        if (qData) {
          setTimeLeft(qData.timeLimitMinutes * 60);
        }
        setLoading(false);
      });
  }, [id, isAuthenticated, navigate]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (loading || submitting || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFinish(); // auto submit
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, submitting, timeLeft]);

  const handleOptionSelect = (ans) => {
    setAnswers({ ...answers, [currentQuestionIdx]: ans });
  };

  const handleNext = () => {
    if (currentQuestionIdx < questions.length - 1) {
      setCurrentQuestionIdx(currentQuestionIdx + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIdx > 0) {
      setCurrentQuestionIdx(currentQuestionIdx - 1);
    }
  };

  const handleFinish = async () => {
    setSubmitting(true);
    let score = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] === q.correctAnswer) score++;
    });
    
    // Pass raw answers so backend can return detailed explanation
    const resultData = {
      quizId: id,
      quizTitle: quiz?.title || 'Unknown Quiz',
      username: user?.username || 'Guest',
      score,
      total: questions.length,
      percentage: Math.round((score / questions.length) * 100),
      timeTaken: (quiz?.timeLimitMinutes * 60) - timeLeft,
      answers
    };

    try {
      const res = await submitResult(resultData);
      navigate(`/result/${res.id}`, { state: { result: res } });
    } catch (err) {
      console.error(err);
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loading">Loading questions...</div>;
  if (!quiz || questions.length === 0) return <div className="error-message">Quiz not found or has no questions.</div>;

  const currentQ = questions[currentQuestionIdx];
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeClass = timeLeft < 60 ? 'timer-critical' : '';

  return (
    <div className="quiz-page">
      <div className="quiz-header glass-panel">
        <div>
          <h1>{quiz.title}</h1>
          <p style={{color: 'var(--text-muted)', marginTop:'0.5rem'}}>{quiz.domain} - {quiz.category}</p>
        </div>
        <div className={`timer ${timeClass}`}>
          ⏱️ {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
        </div>
      </div>

      <div className="question-card glass-panel">
        <div className="question-header">
          <span className="question-counter">Question {currentQuestionIdx + 1} of {questions.length}</span>
        </div>
        
        <div className="question-text">
          <p>{currentQ.text}</p>
        </div>

        <div className="options">
          {currentQ.options.map((opt, i) => (
            <label key={i} className="option">
              <input
                type="radio"
                name={`q-${currentQuestionIdx}`}
                value={opt}
                checked={answers[currentQuestionIdx] === opt}
                onChange={() => handleOptionSelect(opt)}
              />
              <span>{opt}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="quiz-controls">
        <button 
          className="btn-secondary" 
          onClick={handlePrev} 
          disabled={currentQuestionIdx === 0}
        >
          Previous
        </button>
        {currentQuestionIdx === questions.length - 1 ? (
          <button className="btn-success" onClick={handleFinish} disabled={submitting}>
            {submitting ? 'Submitting...' : 'Finish Exam'}
          </button>
        ) : (
          <button className="btn-primary" onClick={handleNext}>
            Next Question
          </button>
        )}
      </div>
    </div>
  );
}

export default QuizPage;
