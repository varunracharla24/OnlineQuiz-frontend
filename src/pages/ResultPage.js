import React, { useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';

function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state?.result;
  const [showDetails, setShowDetails] = useState(false);

  if (!result) {
    return (
      <div className="result-page">
        <div className="result-container glass-panel">
          <h2>No result found.</h2>
          <button className="btn-primary" onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
        </div>
      </div>
    );
  }

  const { score, total, percentage, quizTitle, timeTaken, detailedAnswers } = result;
  const inlineStyle = { '--percentage': percentage };

  return (
    <div className="result-page" style={{ alignItems: 'flex-start', paddingTop: '4rem' }}>
      <div className="result-container glass-panel" style={{ maxWidth: '800px' }}>
        <h1 className="text-gradient">Quiz Completed!</h1>
        <p>You have finished the <strong>{quizTitle}</strong> challenge.</p>
        
        <div className="result-score">
          <div className="score-circle" style={inlineStyle}>
            <span className="score-percentage">{percentage}%</span>
          </div>
          <h2>{score} / {total} Correct</h2>
        </div>

        <div className="result-details">
          <p>
            <span>Time Taken:</span>
            <span>{Math.floor(timeTaken / 60)}m {timeTaken % 60}s</span>
          </p>
          <p>
            <span>Status:</span>
            <span className={`status ${percentage >= 70 ? 'pass' : 'fail'}`}>
              {percentage >= 70 ? 'PASSED' : 'FAILED'}
            </span>
          </p>
        </div>

        <div className="result-actions" style={{ marginBottom: '2rem' }}>
          <button className="btn-secondary" onClick={() => navigate('/dashboard')}>
            View Dashboard
          </button>
          <button className="btn-primary" onClick={() => setShowDetails(!showDetails)}>
            {showDetails ? 'Hide Review' : 'Review Answers'}
          </button>
        </div>

        {showDetails && detailedAnswers && (
          <div className="detailed-review">
            <h3>Detailed Review</h3>
            {detailedAnswers.map((ans, idx) => (
              <div key={idx} className={`review-card ${ans.isCorrect ? 'correct' : 'incorrect'}`}>
                <h4>Q{idx + 1}: {ans.text}</h4>
                <div className="review-stat">
                  <strong>Your Answer:</strong> <span className={ans.isCorrect ? 'text-success' : 'text-danger'}>{ans.userAnswer}</span>
                </div>
                {!ans.isCorrect && (
                  <div className="review-stat">
                    <strong>Correct Answer:</strong> <span className="text-success">{ans.correctAnswer}</span>
                  </div>
                )}
                <div className="explanation">
                  <strong>Explanation:</strong> {ans.explanation}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ResultPage;
