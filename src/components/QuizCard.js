import React from 'react';

const QuizCard = ({ quiz, onStart }) => {
  return (
    <div className="quiz-card">
      <h3>{quiz.title}</h3>
      <p>{quiz.description}</p>
      <div className="quiz-info">
        <span>Questions: {quiz.questionCount}</span>
        <span>Duration: {quiz.duration} mins</span>
      </div>
      <button onClick={() => onStart(quiz.id)} className="btn-start">
        Start Quiz
      </button>
    </div>
  );
};

export default QuizCard;
