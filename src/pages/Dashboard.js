import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllQuizzes } from '../services/quizService';
import { useAuth } from '../context/AuthContext';

function Dashboard() {
  const [quizzesByDomain, setQuizzesByDomain] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    getAllQuizzes()
      .then(data => {
        // Group quizzes by domain
        const grouped = data.reduce((acc, quiz) => {
          const dom = quiz.domain || 'Other';
          if (!acc[dom]) acc[dom] = [];
          acc[dom].push(quiz);
          return acc;
        }, {});
        setQuizzesByDomain(grouped);
        setLoading(false);
      })
      .catch(err => {
        setError("Failed to load quizzes");
        setLoading(false);
      });
  }, [isAuthenticated, navigate]);

  if (loading) return <div className="loading">Loading your challenges...</div>;
  if (error) return <div className="error-message" style={{margin: '2rem'}}>{error}</div>;

  return (
    <div className="dashboard-container">
      <h1 className="text-gradient">Available Challenges</h1>
      
      {Object.keys(quizzesByDomain).map(domain => (
        <div key={domain} className="domain-section">
          <h2>{domain}</h2>
          <div className="quiz-grid">
            {quizzesByDomain[domain].map(quiz => (
              <div key={quiz.id} className="quiz-card glass-panel">
                <img src={quiz.imageUrl} alt={quiz.category} className="quiz-icon" />
                <h3>{quiz.title}</h3>
                <p>{quiz.description}</p>
                <div className="quiz-info">
                  <span>{quiz.questionCount} Questions</span>
                  <span>{quiz.timeLimitMinutes} Mins</span>
                </div>
                <button className="btn-primary" onClick={() => navigate(`/quiz/${quiz.id}`)}>
                  Start Quiz
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default Dashboard;