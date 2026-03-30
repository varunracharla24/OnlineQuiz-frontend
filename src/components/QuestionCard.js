import React from 'react';

const QuestionCard = ({ question, questionNumber, totalQuestions, onAnswerSelect, selectedAnswer }) => {
  return (
    <div className="question-card">
      <div className="question-header">
        <h3>Question {questionNumber} of {totalQuestions}</h3>
      </div>
      <div className="question-text">
        <p>{question.text}</p>
      </div>
      <div className="options">
        {question.options?.map((option, index) => (
          <label key={index} className="option">
            <input
              type="radio"
              name="option"
              value={index}
              checked={selectedAnswer === index}
              onChange={(e) => onAnswerSelect(parseInt(e.target.value))}
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </div>
  );
};

export default QuestionCard;
