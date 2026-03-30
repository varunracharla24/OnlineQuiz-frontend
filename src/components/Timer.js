import React from 'react';

const Timer = ({ seconds, isRunning }) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  const getTimerColor = () => {
    if (seconds <= 60) return 'timer-critical';
    if (seconds <= 300) return 'timer-warning';
    return 'timer-normal';
  };

  return (
    <div className={`timer ${getTimerColor()}`}>
      <span className="timer-label">Time Remaining:</span>
      <span className="timer-value">
        {minutes}:{remainingSeconds < 10 ? '0' : ''}{remainingSeconds}
      </span>
    </div>
  );
};

export default Timer;
